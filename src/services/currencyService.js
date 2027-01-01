/**
 * PocketSaathi 2.0 — Modular Currency Service Adapter
 * Communicates ONLY with the secure backend endpoints:
 *   GET /api/currency/latest?base=INR
 *   GET /api/currency/convert?from=INR&to=USD&amount=1000
 * Never exposes EXCHANGE_RATE_API_KEY in frontend code.
 * Never presents offline reference estimates as live exchange rates.
 */
const API_BASE_URL = (
  import.meta.env.VITE_API_URL || ""
).replace(/\/+$/, "");
export const SUPPORTED_CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: '🇮🇳' },
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: '🇺🇸' },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: '🇪🇺' },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: '🇬🇧' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: '🇯🇵' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', flag: '🇦🇪' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: '🇸🇬' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: '🇦🇺' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: '🇨🇦' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', flag: '🇨🇭' },
];

// Clearly-labeled educational fallback ratios (relative to 1 USD) used ONLY as editable defaults
// when the backend live ExchangeRate-API proxy is offline. NEVER shown as live market rates.
export const OFFLINE_EDITABLE_USD_ANCHORS = {
  USD: 1,
  INR: 85.0,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 150.0,
  AED: 3.67,
  SGD: 1.34,
  AUD: 1.54,
  CAD: 1.39,
  CHF: 0.88,
};

const CACHE_KEY = 'ps_fx_cache_v1';
const CACHE_TTL_MS = 30 * 60 * 1000; // 30 minutes client cache

export function getOfflineCrossRates(base = 'INR') {
  const basePerUsd = OFFLINE_EDITABLE_USD_ANCHORS[base] || 1;
  const rates = {};
  for (const c of SUPPORTED_CURRENCIES) {
    const targetPerUsd = OFFLINE_EDITABLE_USD_ANCHORS[c.code] || 1;
    rates[c.code] = Number((targetPerUsd / basePerUsd).toFixed(6));
  }
  return rates;
}

export async function fetchLatestRates(base = 'INR', forceRefresh = false) {
  // Check client cache first (unless user clicked Refresh)
  if (!forceRefresh) {
    try {
      const raw = localStorage.getItem(`${CACHE_KEY}_${base}`);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed?.ts && Date.now() - parsed.ts < CACHE_TTL_MS && parsed?.rates) {
          return { ...parsed, fromCache: true };
        }
      }
    } catch {
      // ignore cache errors
    }
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
  `${API_BASE_URL}/api/currency/latest?base=${encodeURIComponent(base)}`,
  {
    signal: controller.signal,
  }
);
    clearTimeout(timer);

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    if (!data?.rates || typeof data.rates !== 'object') {
      throw new Error('Invalid currency response');
    }

    const payload = {
      mode: 'live',
      base: data.base || base,
      rates: data.rates,
      provider: data.provider || 'ExchangeRate-API',
      updatedAt: data.updatedAt || null,
      ts: Date.now(),
    };

    try {
      localStorage.setItem(`${CACHE_KEY}_${base}`, JSON.stringify(payload));
    } catch {
      // ignore storage quota
    }
    return payload;
  } catch (err) {
    return {
      mode: 'offline',
      base,
      rates: getOfflineCrossRates(base),
      provider: 'Offline Editable Reference',
      updatedAt: null,
      error: err?.name === 'AbortError' ? 'Backend proxy timeout' : 'Live backend proxy not connected',
    };
  }
}
