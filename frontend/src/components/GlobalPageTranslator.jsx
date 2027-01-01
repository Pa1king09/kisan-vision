import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { getInstantTranslation, translateBatch } from '../utils/translate';

const SKIP_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'NOSCRIPT',
  'CODE',
  'PRE',
  'SVG',
  'PATH',
  'TEXTAREA',
  'CANVAS',
  'VIDEO',
  'AUDIO'
]);

const SKIP_ANCESTOR_SELECTOR =
  '[data-no-translate="true"], [data-kv-t="true"], .leaflet-control-attribution, .recharts-wrapper text';

const NUMERIC_OR_SYMBOL_ONLY =
  /^[0-9₹$€¥£.,:/+\-*~≈±°%()[\]{}<>|\s•·→←↑↓✓✅✕×@#&_—–-]+$/;
const COORD_OR_UNIT_ONLY =
  /^(\d+(\.\d+)?\s*(km|m|m²|ha|ac|acres|guntas|qtl|kg|g|mm|hp|kw|bar|lpm|v|w|°c|°f|%|ms|hrs|px|rem)|[0-9.\-]+\s*°[NSWE]?,?\s*[0-9.\-]+\s*°[NSWE]?)$/i;

function shouldSkipText(trimmed) {
  if (!trimmed || trimmed.length < 2) return true;
  if (NUMERIC_OR_SYMBOL_ONLY.test(trimmed)) return true;
  if (COORD_OR_UNIT_ONLY.test(trimmed)) return true;
  // Must contain at least one alphabetic/word character
  if (!/[A-Za-z]/.test(trimmed)) return true;
  return false;
}

function isInsideSkippedElement(node) {
  let cur = node?.nodeType === 3 ? node.parentElement : node;
  while (cur && cur !== document.body) {
    if (SKIP_TAGS.has(cur.tagName)) return true;
    if (cur.matches && cur.matches(SKIP_ANCESTOR_SELECTOR)) return true;
    cur = cur.parentElement;
  }
  return false;
}

const origNodeText = new WeakMap();
const lastSetText = new WeakMap();
const origAttrs = new WeakMap();
const lastSetAttrs = new WeakMap();

export default function GlobalPageTranslator() {
  const { language } = useLanguage();
  const location = useLocation();
  const genRef = useRef(0);
  const debounceRef = useRef(null);

  useEffect(() => {
    genRef.current += 1;
    const myGen = genRef.current;

    const restoreEnglish = () => {
      if (!document.body) return;
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        const setVal = lastSetText.get(node);
        const orig = origNodeText.get(node);
        // Only restore if this node still holds the exact string set by GlobalPageTranslator
        if (setVal !== undefined && orig !== undefined && node.nodeValue === setVal && node.nodeValue !== orig) {
          node.nodeValue = orig;
        }
        lastSetText.delete(node);
        origNodeText.delete(node);
      }
      document.querySelectorAll('[placeholder], [title]').forEach((el) => {
        const saved = origAttrs.get(el);
        const setObj = lastSetAttrs.get(el);
        if (!saved || !setObj) return;
        if (setObj.placeholder !== undefined && saved.placeholder !== undefined && el.getAttribute('placeholder') === setObj.placeholder) {
          el.setAttribute('placeholder', saved.placeholder);
        }
        if (setObj.title !== undefined && saved.title !== undefined && el.getAttribute('title') === setObj.title) {
          el.setAttribute('title', saved.title);
        }
        lastSetAttrs.delete(el);
        origAttrs.delete(el);
      });
    };

    if (!language || language === 'en') {
      restoreEnglish();
      return undefined;
    }

    const processDom = async () => {
      if (myGen !== genRef.current || !document.body) return;

      const textWork = [];
      const attrWork = [];
      const uniqueStrings = new Set();

      // 1. Collect all visible/translatable Text nodes
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (isInsideSkippedElement(node)) continue;
        const raw = node.nodeValue;
        if (!raw) continue;

        // Detect if React updated this text node since our last translation write
        const prevSet = lastSetText.get(node);
        let sourceRaw = origNodeText.get(node);
        if (sourceRaw === undefined || (prevSet !== undefined && raw !== prevSet)) {
          sourceRaw = raw;
        }

        const leadMatch = sourceRaw.match(/^\s*/);
        const trailMatch = sourceRaw.match(/\s*$/);
        const lead = leadMatch ? leadMatch[0] : '';
        const trail = trailMatch ? trailMatch[0] : '';
        const trimmed = sourceRaw.trim();

        if (shouldSkipText(trimmed)) continue;

        // Only track nodes with real English/translatable source text
        origNodeText.set(node, sourceRaw);

        const fast = getInstantTranslation(trimmed, language);
        if (fast !== trimmed) {
          const finalStr = `${lead}${fast}${trail}`;
          if (node.nodeValue !== finalStr) {
            lastSetText.set(node, finalStr);
            node.nodeValue = finalStr;
          }
        } else {
          textWork.push({ node, lead, trail, trimmed });
          uniqueStrings.add(trimmed);
        }
      }

      // 2. Collect placeholder and title attributes
      document.querySelectorAll('input[placeholder], textarea[placeholder], [title]').forEach((el) => {
        if (isInsideSkippedElement(el)) return;
        const savedOrig = origAttrs.get(el) || {};
        const savedSet = lastSetAttrs.get(el) || {};

        for (const attr of ['placeholder', 'title']) {
          const curVal = el.getAttribute(attr);
          if (!curVal) continue;
          let srcVal = savedOrig[attr];
          if (srcVal === undefined || (savedSet[attr] !== undefined && curVal !== savedSet[attr])) {
            srcVal = curVal;
            savedOrig[attr] = srcVal;
            origAttrs.set(el, savedOrig);
          }
          const trimmed = srcVal.trim();
          if (shouldSkipText(trimmed)) continue;

          const fast = getInstantTranslation(trimmed, language);
          if (fast !== trimmed) {
            if (curVal !== fast) {
              savedSet[attr] = fast;
              lastSetAttrs.set(el, savedSet);
              el.setAttribute(attr, fast);
            }
          } else {
            attrWork.push({ el, attr, trimmed });
            uniqueStrings.add(trimmed);
          }
        }
      });

      if (uniqueStrings.size === 0) return;

      const list = Array.from(uniqueStrings);
      const translatedList = await translateBatch(list, language);
      if (myGen !== genRef.current) return;

      const map = new Map();
      for (let i = 0; i < list.length; i++) {
        map.set(list[i], translatedList[i] || list[i]);
      }

      for (const item of textWork) {
        if (!item.node.isConnected) continue;
        // Guard against React having changed the node while async batch ran
        const curRaw = item.node.nodeValue;
        const origRaw = origNodeText.get(item.node);
        const prevSet = lastSetText.get(item.node);
        if (curRaw !== origRaw && curRaw !== prevSet) continue;

        const tr = map.get(item.trimmed);
        if (tr && tr !== item.trimmed) {
          const finalStr = `${item.lead}${tr}${item.trail}`;
          lastSetText.set(item.node, finalStr);
          item.node.nodeValue = finalStr;
        }
      }

      for (const item of attrWork) {
        if (!item.el.isConnected) continue;
        const tr = map.get(item.trimmed);
        if (tr && tr !== item.trimmed) {
          const setObj = lastSetAttrs.get(item.el) || {};
          setObj[item.attr] = tr;
          lastSetAttrs.set(item.el, setObj);
          item.el.setAttribute(item.attr, tr);
        }
      }
    };

    const scheduleScan = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        processDom();
      }, 90);
    };

    // Initial scan on mount / language switch / route navigation
    scheduleScan();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'characterData') {
          if (m.target.nodeValue === lastSetText.get(m.target)) continue;
          if (!isInsideSkippedElement(m.target)) {
            scheduleScan();
            return;
          }
        } else if (m.type === 'childList' && (m.addedNodes.length > 0)) {
          scheduleScan();
          return;
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      observer.disconnect();
    };
  }, [language, location.pathname]);

  return null;
}
