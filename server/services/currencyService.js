import { env } from '../config/env.js';

export const VALID_CURRENCIES = new Set([
  'INR',
  'USD',
  'EUR',
  'GBP',
  'JPY',
  'AED',
  'SGD',
  'AUD',
  'CAD',
  'CHF',
]);

const fxCache = new Map();

export async function getLatestRates(base = 'INR') {
  const normalized = String(base || 'INR').toUpperCase();
  if (!VALID_CURRENCIES.has(normalized)) {
    const err = new Error(`Unsupported base currency: ${normalized}`);
    err.status = 400;
    throw err;
  }

  const cached = fxCache.get(normalized);
  if (cached && Date.now() - cached.ts < env.exchangeRateCacheTtlMs) {
    return { ...cached.data, fromCache: true };
  }

  if (!env.exchangeRateApiKey) {
    const err = new Error('EXCHANGE_RATE_API_KEY is not configured on the backend server.');
    err.status = 503;
    throw err;
  }

  // Official ExchangeRate-API v6 URL structure uses key in server-side URL path
  // (or Bearer header when pointing at a compatible proxy endpoint).
  const isV6Direct = /exchangerate-api\.com\/v6$/i.test(env.exchangeRateBaseUrl);
  const url = isV6Direct
    ? `${env.exchangeRateBaseUrl}/${encodeURIComponent(env.exchangeRateApiKey)}/latest/${encodeURIComponent(normalized)}`
    : `${env.exchangeRateBaseUrl}/latest/${encodeURIComponent(normalized)}`;

  const headers = isV6Direct
    ? { Accept: 'application/json' }
    : { Accept: 'application/json', Authorization: `Bearer ${env.exchangeRateApiKey}` };

  let upstream;
  try {
    upstream = await fetch(url, { headers });
  } catch {
    const err = new Error('Network error reaching ExchangeRate-API.');
    err.status = 502;
    err.publicMessage = 'Unable to connect to ExchangeRate-API right now.';
    throw err;
  }

  if (upstream.status === 429) {
    const err = new Error('ExchangeRate-API quota or rate limit reached.');
    err.status = 429;
    throw err;
  }
  if (upstream.status === 401 || upstream.status === 403) {
    const err = new Error('ExchangeRate-API rejected the server API key.');
    err.status = 502;
    err.publicMessage = 'ExchangeRate-API authentication failed. Check server/.env key.';
    throw err;
  }
  if (!upstream.ok) {
    const err = new Error(`ExchangeRate-API returned HTTP ${upstream.status}`);
    err.status = 502;
    err.publicMessage = `ExchangeRate-API error (HTTP ${upstream.status}).`;
    throw err;
  }

  const json = await upstream.json();
  if (json?.result !== 'success' || !json?.conversion_rates) {
    const err = new Error(json?.['error-type'] || 'Invalid currency response from provider.');
    err.status = 502;
    err.publicMessage = 'Invalid response received from ExchangeRate-API.';
    throw err;
  }

  const filtered = {};
  for (const code of VALID_CURRENCIES) {
    if (typeof json.conversion_rates[code] === 'number') {
      filtered[code] = json.conversion_rates[code];
    }
  }

  const payload = {
    base: json.base_code || normalized,
    rates: filtered,
    provider: 'ExchangeRate-API',
    updatedAt: json.time_last_update_utc || new Date().toUTCString(),
    nextUpdateAt: json.time_next_update_utc || null,
  };

  fxCache.set(normalized, { ts: Date.now(), data: payload });
  return { ...payload, fromCache: false };
}

export async function convertCurrency(from, to, amount) {
  const fromCode = String(from || 'INR').toUpperCase();
  const toCode = String(to || 'USD').toUpperCase();
  const amt = Number(amount);

  if (!VALID_CURRENCIES.has(fromCode) || !VALID_CURRENCIES.has(toCode)) {
    const err = new Error('Invalid or unsupported currency code.');
    err.status = 400;
    throw err;
  }
  if (!Number.isFinite(amt) || amt < 0 || amt > 1e12) {
    const err = new Error('Amount must be a valid non-negative number.');
    err.status = 400;
    throw err;
  }

  const latest = await getLatestRates(fromCode);
  const rate = latest.rates[toCode];
  if (typeof rate !== 'number') {
    const err = new Error(`Rate for ${fromCode} -> ${toCode} unavailable.`);
    err.status = 404;
    throw err;
  }

  return {
    from: fromCode,
    to: toCode,
    amount: amt,
    rate,
    converted: Number((amt * rate).toFixed(4)),
    provider: latest.provider,
    updatedAt: latest.updatedAt,
    fromCache: latest.fromCache,
  };
}
