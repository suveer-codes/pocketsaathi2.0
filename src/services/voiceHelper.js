/**
 * Browser Web Speech API helper for Students & Rural Learners
 * Reads text aloud in English (en-IN), Telugu (te-IN), Tamil (ta-IN), or Hindi (hi-IN).
 */

const LANG_LOCALES = {
  en: 'en-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
};

export function isSpeechSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeaking() {
  if (isSpeechSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

export function speakText(text, lang = 'en', onEnd) {
  if (!isSpeechSupported() || !text) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(String(text));
    const targetLocale = LANG_LOCALES[lang] || 'en-IN';
    utterance.lang = targetLocale;
    utterance.rate = 0.92; // slightly slower for easy understanding
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices() || [];
    const exactMatch = voices.find((v) => v.lang?.toLowerCase() === targetLocale.toLowerCase());
    const prefixMatch = voices.find((v) => v.lang?.toLowerCase().startsWith(lang));
    if (exactMatch) utterance.voice = exactMatch;
    else if (prefixMatch) utterance.voice = prefixMatch;

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
