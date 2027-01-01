const express = require('express');
const axios = require('axios');
const router = express.Router();

const GOOGLE_LANG_MAP = {
  en: 'en',
  hi: 'hi',
  bn: 'bn',
  te: 'te',
  mr: 'mr',
  ta: 'ta',
  gu: 'gu',
  kn: 'kn',
  ml: 'ml',
  pa: 'pa',
  or: 'or',
  as: 'as',
  ur: 'ur',
  mai: 'mai',
  sa: 'sa',
  kok: 'gom',
  ks: 'ks',
  sd: 'sd',
  ne: 'ne',
  mni: 'mni',
  bodo: 'brx',
  doi: 'doi'
};

// Server-side in-memory cache so navigating pages across sessions is instant
const serverTransCache = new Map();
const MAX_CACHE_ENTRIES = 25000;

function setCache(lang, src, dst) {
  if (serverTransCache.size > MAX_CACHE_ENTRIES) {
    // Drop oldest 20% entries if cache fills up
    let i = 0;
    for (const k of serverTransCache.keys()) {
      serverTransCache.delete(k);
      if (++i >= 5000) break;
    }
  }
  serverTransCache.set(`${lang}::${src}`, dst);
}

async function fetchGoogleTranslate(text, googleLang) {
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(googleLang)}&dt=t&q=${encodeURIComponent(text)}`;
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Google HTTP ${res.status}`);
  }
  const data = await res.json();
  const chunks = data?.[0];
  if (!Array.isArray(chunks)) throw new Error('Invalid Google payload');
  return chunks.map((c) => c[0] || '').join('') || text;
}

async function fetchMyMemoryTranslate(text, googleLang) {
  const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${encodeURIComponent(googleLang)}`;
  const res = await fetch(url);
  if (!res.ok) return text;
  const data = await res.json();
  const out = data?.responseData?.translatedText;
  if (typeof out === 'string' && out.trim() && !out.toUpperCase().includes('MYMEMORY WARNING')) {
    return out.trim();
  }
  return text;
}

async function translateSingleWithBackup(text, googleLang) {
  try {
    return await fetchGoogleTranslate(text, googleLang);
  } catch {
    try {
      return await fetchMyMemoryTranslate(text, googleLang);
    } catch {
      return text;
    }
  }
}

async function translateChunkSafely(items, targetLang, googleLang) {
  if (!items.length) return {};
  const resultMap = {};

  if (items.length === 1) {
    const tr = await translateSingleWithBackup(items[0], googleLang);
    resultMap[items[0]] = tr;
    if (tr && tr !== items[0]) setCache(targetLang, items[0], tr);
    return resultMap;
  }

  const DELIM = '\n###\n';
  const joined = items.join(DELIM);

  try {
    const translatedJoined = await fetchGoogleTranslate(joined, googleLang);
    const parts = translatedJoined.split(/\n*\s*###\s*\n*/);
    if (parts.length === items.length) {
      for (let i = 0; i < items.length; i++) {
        const clean = parts[i].trim() || items[i];
        resultMap[items[i]] = clean;
        if (clean && clean !== items[i]) setCache(targetLang, items[i], clean);
      }
      return resultMap;
    }
  } catch {
    // Fall through to gentle backup below
  }

  // Gentle sequential backup with MyMemory failover so alignment is guaranteed and 429s are avoided
  for (const item of items) {
    const tr = await translateSingleWithBackup(item, googleLang);
    resultMap[item] = tr;
    if (tr && tr !== item) setCache(targetLang, item, tr);
  }
  return resultMap;
}

// POST /api/translate-batch
router.post('/translate-batch', async (req, res) => {
  try {
    const { targetLang = 'en', texts = [] } = req.body || {};
    if (!Array.isArray(texts) || texts.length === 0 || !targetLang || targetLang === 'en') {
      return res.json({ success: true, targetLang, translations: {} });
    }

    const googleLang = GOOGLE_LANG_MAP[targetLang] || targetLang;
    const uniqueTexts = [...new Set(
      texts
        .filter((t) => typeof t === 'string' && t.trim().length > 0 && t.length <= 800)
        .map((t) => t.trim())
    )].slice(0, 120);

    const translations = {};
    const missing = [];

    for (const txt of uniqueTexts) {
      const hit = serverTransCache.get(`${targetLang}::${txt}`);
      if (hit !== undefined) {
        translations[txt] = hit;
      } else {
        missing.push(txt);
      }
    }

    if (missing.length > 0) {
      // Group missing strings into safe chunks (<= 14 items AND <= 1400 chars per request)
      const chunks = [];
      let current = [];
      let currentLen = 0;
      for (const item of missing) {
        if (current.length >= 14 || (currentLen + item.length > 1400 && current.length > 0)) {
          chunks.push(current);
          current = [];
          currentLen = 0;
        }
        current.push(item);
        currentLen += item.length + 5;
      }
      if (current.length > 0) chunks.push(current);

      // Process chunks sequentially cleanly to avoid triggering upstream 429 burst blocks
      for (const ch of chunks) {
        const m = await translateChunkSafely(ch, targetLang, googleLang);
        Object.assign(translations, m);
      }
    }

    return res.json({
      success: true,
      targetLang,
      cachedCount: uniqueTexts.length - missing.length,
      translatedCount: missing.length,
      translations
    });
  } catch (err) {
    console.warn('[Translate] Batch fallback error:', err.message);
    return res.status(500).json({ success: false, message: 'Translation failed', translations: {} });
  }
});

module.exports = router;
