/**
 * Pleasant Zero-Dependency Web Audio Synthesizer for PocketSaathi 2.0
 * Produces soft, modern UI navigation & interaction chimes with no external files.
 */

const SOUND_PREF_KEY = 'pocketsaathi_v2_sound_enabled';
let audioCtx = null;
let lastClickTime = 0;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled() {
  try {
    const raw = localStorage.getItem(SOUND_PREF_KEY);
    return raw === null ? true : raw === 'true';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled) {
  try {
    localStorage.setItem(SOUND_PREF_KEY, String(Boolean(enabled)));
  } catch {
    // ignore
  }
}

function playTone(freq, startOffset, duration, volume = 0.08, type = 'sine', slideTo = null) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.025);
}

/** Soft futuristic glide chime for sidebar & page navigation */
export function playNavSound() {
  if (!isSoundEnabled()) return;
  try {
    playTone(523.25, 0, 0.14, 0.075, 'triangle', 659.25); // C5 -> E5
    playTone(783.99, 0.06, 0.18, 0.05, 'sine', 880); // G5 -> A5
  } catch {
    // ignore
  }
}

/** Sparkling ascending chord when launching a feature card from the Hub */
export function playFeatureLaunchSound() {
  if (!isSoundEnabled()) return;
  try {
    playTone(440, 0, 0.14, 0.07, 'triangle', 554.37); // A4 -> C#5
    playTone(659.25, 0.06, 0.18, 0.065, 'sine'); // E5
    playTone(880, 0.12, 0.28, 0.055, 'sine', 1046.5); // A5 -> C6
  } catch {
    // ignore
  }
}

/** Signature warm harp-like fanfare when clicking the PocketSaathi logo to return to first page */
export function playHomeReturnSound() {
  if (!isSoundEnabled()) return;
  try {
    playTone(392.0, 0, 0.16, 0.08, 'triangle'); // G4
    playTone(523.25, 0.06, 0.18, 0.075, 'sine'); // C5
    playTone(659.25, 0.12, 0.22, 0.07, 'sine'); // E5
    playTone(1046.5, 0.18, 0.34, 0.055, 'sine', 1174.66); // C6 -> D6 shimmer
  } catch {
    // ignore
  }
}

/** Subtle crisp tap sound for clicking buttons, tabs, options & text cards inside any feature */
export function playSoftClickSound() {
  if (!isSoundEnabled()) return;
  const now = performance.now();
  if (now - lastClickTime < 65) return; // avoid overlap
  lastClickTime = now;
  try {
    playTone(620, 0, 0.06, 0.032, 'sine', 780);
  } catch {
    // ignore
  }
}

/** Crisp double-pop for tabs, cards & term chips inside features */
export function playTabSound() {
  if (!isSoundEnabled()) return;
  const now = performance.now();
  if (now - lastClickTime < 65) return;
  lastClickTime = now;
  try {
    playTone(587.33, 0, 0.07, 0.04, 'triangle', 740);
  } catch {
    // ignore
  }
}

/** Uplifting chime for positive feedback / calculations / completions */
export function playSuccessSound() {
  if (!isSoundEnabled()) return;
  try {
    playTone(523.25, 0, 0.12, 0.06, 'sine');
    playTone(659.25, 0.08, 0.14, 0.06, 'sine');
    playTone(783.99, 0.16, 0.24, 0.055, 'triangle');
  } catch {
    // ignore
  }
}

/** Gentle subtle tick for hover/toggles */
export function playHoverTick() {
  if (!isSoundEnabled()) return;
  try {
    playTone(680, 0, 0.05, 0.025, 'sine', 740);
  } catch {
    // ignore
  }
}
