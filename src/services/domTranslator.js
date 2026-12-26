/**
 * Live Whole-Website DOM Translator for PocketSaathi 2.0
 *
 * - Merges FULL_DICT + EXTRA_DICT so switching to Telugu (te), Tamil (ta), or Hindi (hi)
 *   translates the ENTIRE website cleanly with zero ugly half-English word mixing!
 * - Preserves exact original English text in a WeakMap so switching back to English
 *   restores every single text node & attribute instantaneously.
 * - Watches dynamic React updates with a MutationObserver.
 */

import { FULL_DICT, DYNAMIC_PATTERNS } from '../data/fullTranslations.js';
import { EXTRA_DICT } from '../data/extraTranslations.js';
import { COMPLETE_DICT } from '../data/completeTranslations.js';

const COMBINED_DICT = { ...FULL_DICT, ...EXTRA_DICT, ...COMPLETE_DICT };
const LANG_INDEX = { te: 0, ta: 1, hi: 2 };
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA', 'SVG', 'PATH', 'TEXT', 'TSPAN']);
const TRANSLATED_ATTRS = ['placeholder', 'title', 'aria-label'];

const nodeOriginal = new WeakMap();
const nodeLastWritten = new WeakMap();
const attrOriginal = new WeakMap();
const attrLastWritten = new WeakMap();

let activeObserver = null;
let currentLang = 'en';
let isMutating = false;

const LOWER_DICT = new Map();
for (const [k, v] of Object.entries(COMBINED_DICT)) {
  LOWER_DICT.set(k.trim().toLowerCase(), v);
}

function shouldSkipText(text) {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length < 2) return true;
  if (/^[\d\s₹$€£¥%.,:/+\-–—•()|]+$/.test(trimmed)) return true;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return true;
  if (/^PocketSaathi(\s+2\.0)?$/i.test(trimmed)) return true;
  if (/^L\d+$/.test(trimmed)) return true;
  return false;
}

export function translatePhrase(rawText, lang) {
  if (!lang || lang === 'en' || !(lang in LANG_INDEX)) return rawText;
  const idx = LANG_INDEX[lang];
  const leading = rawText.match(/^\s*/)?.[0] || '';
  const trailing = rawText.match(/\s*$/)?.[0] || '';
  const core = rawText.trim().replace(/\s+/g, ' ');

  if (shouldSkipText(core)) return rawText;

  // 1. Exact native dictionary match
  if (COMBINED_DICT[core]) {
    return `${leading}${COMBINED_DICT[core][idx]}${trailing}`;
  }

  // 2. Case-insensitive exact match
  const lower = LOWER_DICT.get(core.toLowerCase());
  if (lower) {
    return `${leading}${lower[idx]}${trailing}`;
  }

  // 3. Dynamic regex pattern match (greetings, counts, streaks, scores, progress)
  for (const [regex, replacer] of DYNAMIC_PATTERNS) {
    const match = core.match(regex);
    if (match) {
      return `${leading}${replacer(match, idx)}${trailing}`;
    }
  }

  // 4. Clean Page X / Y pattern
  const pageMatch = core.match(/^Page\s+(\d+)\s*\/\s*(\d+)$/);
  if (pageMatch) {
    const label = [
      `పేజీ ${pageMatch[1]} / ${pageMatch[2]}`,
      `பக்கம் ${pageMatch[1]} / ${pageMatch[2]}`,
      `पृष्ठ ${pageMatch[1]} / ${pageMatch[2]}`,
    ][idx];
    return `${leading}${label}${trailing}`;
  }

  // 5. Clean "X / Y Live" category badge
  const liveCatMatch = core.match(/^(\d+)\s*\/\s*(\d+)\s+Live$/);
  if (liveCatMatch) {
    const label = [
      `${liveCatMatch[1]} / ${liveCatMatch[2]} లైవ్`,
      `${liveCatMatch[1]} / ${liveCatMatch[2]} நேரலை`,
      `${liveCatMatch[1]} / ${liveCatMatch[2]} लाइव`,
    ][idx];
    return `${leading}${label}${trailing}`;
  }

  // 6. Clean "Interactive Helper (X/Y)" badge
  const helperMatch = core.match(/^Interactive Helper\s*\((\d+)\/(\d+)\)$/);
  if (helperMatch) {
    const label = [
      `మార్గదర్శి (${helperMatch[1]}/${helperMatch[2]})`,
      `வழிகாட்டி (${helperMatch[1]}/${helperMatch[2]})`,
      `इंटरैक्टिव गाइड (${helperMatch[1]}/${helperMatch[2]})`,
    ][idx];
    return `${leading}${label}${trailing}`;
  }

  // 7. Return untouched instead of creating broken half-English word mixes
  return rawText;
}

function isInsideSkippedElement(node) {
  let el = node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement;
  while (el) {
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.hasAttribute && el.hasAttribute('data-no-translate')) return true;
    if (el.classList && el.classList.contains('recharts-wrapper')) return true;
    el = el.parentElement;
  }
  return false;
}

function processTextNode(node, lang) {
  if (isInsideSkippedElement(node)) return;
  const currentVal = node.nodeValue || '';

  const lastWritten = nodeLastWritten.get(node);
  if (
    !nodeOriginal.has(node) ||
    (lastWritten !== undefined && currentVal !== lastWritten && currentVal !== nodeOriginal.get(node))
  ) {
    nodeOriginal.set(node, currentVal);
  }

  const orig = nodeOriginal.get(node);
  const nextVal = lang === 'en' ? orig : translatePhrase(orig, lang);

  if (nextVal !== currentVal) {
    nodeLastWritten.set(node, nextVal);
    node.nodeValue = nextVal;
  }
}

function processElementAttrs(el, lang) {
  if (!el || el.nodeType !== Node.ELEMENT_NODE) return;
  if (el.hasAttribute && el.hasAttribute('data-no-translate')) return;
  if (SKIP_TAGS.has(el.tagName)) return;

  let origMap = attrOriginal.get(el);
  let writtenMap = attrLastWritten.get(el);
  if (!origMap) {
    origMap = {};
    attrOriginal.set(el, origMap);
  }
  if (!writtenMap) {
    writtenMap = {};
    attrLastWritten.set(el, writtenMap);
  }

  for (const attr of TRANSLATED_ATTRS) {
    if (!el.hasAttribute(attr)) continue;
    const current = el.getAttribute(attr) || '';
    if (
      origMap[attr] === undefined ||
      (writtenMap[attr] !== undefined && current !== writtenMap[attr] && current !== origMap[attr])
    ) {
      origMap[attr] = current;
    }
    const next = lang === 'en' ? origMap[attr] : translatePhrase(origMap[attr], lang);
    if (next !== current) {
      writtenMap[attr] = next;
      el.setAttribute(attr, next);
    }
  }
}

function walkAndTranslate(root, lang) {
  if (!root) return;
  if (root.nodeType === Node.TEXT_NODE) {
    processTextNode(root, lang);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return;
  if (SKIP_TAGS.has(root.tagName)) return;
  if (root.hasAttribute && root.hasAttribute('data-no-translate')) return;

  processElementAttrs(root, lang);

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT,
    null
  );
  let node = walker.nextNode();
  while (node) {
    if (node.nodeType === Node.TEXT_NODE) {
      processTextNode(node, lang);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      processElementAttrs(node, lang);
    }
    node = walker.nextNode();
  }
}

export function applySiteTranslation(lang) {
  if (typeof document === 'undefined' || !document.body) return;
  currentLang = lang || 'en';

  isMutating = true;
  try {
    walkAndTranslate(document.body, currentLang);
  } finally {
    isMutating = false;
  }
}

export function startTranslationObserver(getLang) {
  if (typeof document === 'undefined' || !document.body) return () => {};
  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }

  let scheduled = false;
  const runBatch = () => {
    scheduled = false;
    const lang = getLang();
    if (!lang || lang === 'en') return;
    isMutating = true;
    try {
      walkAndTranslate(document.body, lang);
    } finally {
      isMutating = false;
    }
  };

  activeObserver = new MutationObserver(() => {
    if (isMutating) return;
    const lang = getLang();
    if (!lang || lang === 'en') return;
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(runBatch);
    }
  });

  activeObserver.observe(document.body, {
    childList: true,
    subtree: true,
    characterData: true,
  });

  return () => {
    if (activeObserver) {
      activeObserver.disconnect();
      activeObserver = null;
    }
  };
}
