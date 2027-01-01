/**
 * Unified 22-language translation engine:
 * 1. Synchronous 22-language offline JSON lookup (direct match + reverse en.json key match)
 * 2. In-memory + localStorage 7-day cache
 * 3. 45ms micro-batcher routing uncached phrases through /api/translate-batch
 *    (with direct Google Translate fallback if offline)
 */

import ALL_TRANSLATIONS from '../locales/index.js';
import { getActiveApiUrl } from './mobileInit';

const CACHE_PREFIX = 'cv_trans_';
const CACHE_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000;

const GOOGLE_LANG_MAP = {
  en: 'en', hi: 'hi', bn: 'bn', te: 'te', mr: 'mr', ta: 'ta', gu: 'gu',
  kn: 'kn', ml: 'ml', pa: 'pa', or: 'or', as: 'as', ur: 'ur', mai: 'mai',
  sa: 'sa', kok: 'gom', ks: 'ks', sd: 'sd', ne: 'ne', mni: 'mni', bodo: 'brx', doi: 'doi'
};

// Build reverse index from English text -> canonical locale key once at startup
const EN_TEXT_TO_KEY = new Map();
if (ALL_TRANSLATIONS?.en) {
  for (const [k, v] of Object.entries(ALL_TRANSLATIONS.en)) {
    if (typeof v === 'string' && v.trim()) {
      EN_TEXT_TO_KEY.set(v.trim().toLowerCase(), k);
    }
  }
}

const memCache = new Map();
const inFlightRequests = new Map();

function getCacheKey(text, lang) {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = ((hash << 5) - hash) + text.charCodeAt(i);
    hash |= 0;
  }
  return `${CACHE_PREFIX}${lang}_${hash}`;
}

function getFromCache(text, lang) {
  const mKey = `${lang}::${text}`;
  if (memCache.has(mKey)) return memCache.get(mKey);
  try {
    const key = getCacheKey(text, lang);
    const item = localStorage.getItem(key);
    if (!item) return null;
    const { value, timestamp } = JSON.parse(item);
    if (Date.now() - timestamp > CACHE_EXPIRY_MS) {
      localStorage.removeItem(key);
      return null;
    }
    memCache.set(mKey, value);
    return value;
  } catch {
    return null;
  }
}

function setToCache(text, lang, translated) {
  memCache.set(`${lang}::${text}`, translated);
  try {
    const key = getCacheKey(text, lang);
    localStorage.setItem(key, JSON.stringify({ value: translated, timestamp: Date.now() }));
  } catch {
    // localStorage quota full — keep in memCache
  }
}

/**
 * Synchronous offline lookup using locales JSON + English reverse-key lookup + cache.
 */
export function getInstantTranslation(text, targetLang) {
  if (!text || typeof text !== 'string' || !text.trim()) return text;
  if (!targetLang || targetLang === 'en') return text;

  const trimmed = text.trim();
  const dict = ALL_TRANSLATIONS[targetLang];
  if (dict) {
    if (dict[trimmed] !== undefined) return dict[trimmed];
    if (dict[text] !== undefined) return dict[text];
    const lower = trimmed.toLowerCase();
    if (dict[lower] !== undefined) return dict[lower];

    // Check canonical key mapped from en.json (unlocks 900+ key-based translations!)
    const mappedKey = EN_TEXT_TO_KEY.get(lower);
    if (mappedKey && dict[mappedKey] !== undefined) return dict[mappedKey];
  }

  const cached = getFromCache(trimmed, targetLang) || getFromCache(text, targetLang);
  if (cached) return cached;

  return text;
}

// Micro-batcher queue per target language so bursts coalesce into 1 API call
const batchQueues = new Map();

async function dispatchBatchToServerOrGoogle(targetLang, items) {
  const resultMap = {};
  if (!items.length) return resultMap;

  // 1. Try fast backend proxy (cached in RAM + chunked)
  try {
    const apiBase = getActiveApiUrl().replace(/\/+$/, '');
    const res = await fetch(`${apiBase}/translate-batch`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetLang, texts: items })
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.translations && typeof json.translations === 'object') {
        for (const item of items) {
          const val = json.translations[item] || item;
          resultMap[item] = val;
          if (val !== item) setToCache(item, targetLang, val);
        }
        return resultMap;
      }
    }
  } catch {
    // Backend unavailable — fall through cleanly to direct Google Translate
  }

  // 2. Fallback: Direct Google Translate chunked via delimiter
  const googleLang = GOOGLE_LANG_MAP[targetLang] || targetLang;
  const CHUNK_SIZE = 12;
  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const slice = items.slice(i, i + CHUNK_SIZE);
    try {
      const joined = slice.join('\n###\n');
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(googleLang)}&dt=t&q=${encodeURIComponent(joined)}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        const combined = data[0]?.map((chunk) => chunk[0] || '').join('') || '';
        const parts = combined.split(/\n*\s*###\s*\n*/);
        if (parts.length === slice.length) {
          slice.forEach((src, idx) => {
            const val = parts[idx].trim() || src;
            resultMap[src] = val;
            setToCache(src, targetLang, val);
          });
          continue;
        }
      }
    } catch {}
    slice.forEach((src) => { resultMap[src] = src; });
  }
  return resultMap;
}

function enqueueMicroBatch(trimmedText, targetLang) {
  const flightKey = `${targetLang}::${trimmedText}`;
  if (inFlightRequests.has(flightKey)) {
    return inFlightRequests.get(flightKey);
  }

  const promise = new Promise((resolve) => {
    let q = batchQueues.get(targetLang);
    if (!q) {
      q = { entries: new Map(), timer: null };
      batchQueues.set(targetLang, q);
    }
    if (!q.entries.has(trimmedText)) {
      q.entries.set(trimmedText, []);
    }
    q.entries.get(trimmedText).push(resolve);

    if (!q.timer) {
      q.timer = setTimeout(async () => {
        const snapshot = new Map(q.entries);
        q.entries.clear();
        q.timer = null;

        const allKeys = Array.from(snapshot.keys());
        // Split into batches of 80 max per POST
        for (let i = 0; i < allKeys.length; i += 80) {
          const slice = allKeys.slice(i, i + 80);
          const translatedMap = await dispatchBatchToServerOrGoogle(targetLang, slice);
          for (const key of slice) {
            const val = translatedMap[key] || key;
            inFlightRequests.delete(`${targetLang}::${key}`);
            const resolvers = snapshot.get(key) || [];
            resolvers.forEach((resFn) => resFn(val));
          }
        }
      }, 45);
    }
  });

  inFlightRequests.set(flightKey, promise);
  return promise;
}

export async function translateText(text, targetLang) {
  if (!text || typeof text !== 'string' || !text.trim()) return text;
  if (!targetLang || targetLang === 'en') return text;

  const trimmed = text.trim();
  const instant = getInstantTranslation(trimmed, targetLang);
  if (instant !== trimmed) return instant;

  return enqueueMicroBatch(trimmed, targetLang);
}

export async function translateBatch(texts, targetLang) {
  if (!texts || texts.length === 0) return [];
  if (!targetLang || targetLang === 'en') return texts;

  const uniqueMissing = [];
  const results = new Array(texts.length);

  for (let i = 0; i < texts.length; i++) {
    const raw = texts[i];
    if (!raw || typeof raw !== 'string' || !raw.trim()) {
      results[i] = raw;
      continue;
    }
    const trimmed = raw.trim();
    const fast = getInstantTranslation(trimmed, targetLang);
    if (fast !== trimmed) {
      results[i] = fast;
    } else {
      results[i] = null;
      if (!uniqueMissing.includes(trimmed)) uniqueMissing.push(trimmed);
    }
  }

  if (uniqueMissing.length === 0) return results;

  const resolvedMap = await dispatchBatchToServerOrGoogle(targetLang, uniqueMissing);
  for (let i = 0; i < texts.length; i++) {
    if (results[i] === null) {
      const trimmed = texts[i].trim();
      results[i] = resolvedMap[trimmed] || texts[i];
    }
  }
  return results;
}
