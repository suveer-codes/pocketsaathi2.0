/**
 * Official MoSPI eSankhyiki CPI API Service (https://api.mospi.gov.in)
 * Based on the official OpenAPI specification:
 *   - POST /api/login           -> Obtain short-lived JWT Bearer token (~15 min)
 *   - GET  /api/cpi/getCPIIndex -> Group/Sub-Group CPI Index & Inflation
 *   - GET  /api/cpi/getItemIndex-> Item-level CPI Index & Inflation
 *
 * Never stores or leaks MoSPI credentials in frontend code or logs.
 * Never fabricates official CPI figures when credentials are unconfigured.
 */

import { env } from '../config/env.js';

let cachedToken = null;
let tokenExpiresAt = 0;
const cpiCache = new Map();

async function getAccessToken(forceRefresh = false) {
  if (!env.mospiEmail || !env.mospiPassword) {
    const err = new Error('MoSPI credentials are not configured on the backend server.');
    err.status = 503;
    err.publicMessage =
      'MoSPI API credentials (MOSPI_EMAIL, MOSPI_PASSWORD) are not yet configured in server/.env.';
    throw err;
  }

  if (!forceRefresh && cachedToken && Date.now() < tokenExpiresAt) {
    return cachedToken;
  }

  let res;
  try {
    res = await fetch(`${env.mospiBaseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        email: env.mospiEmail,
        password: env.mospiPassword,
      }),
    });
  } catch {
    const err = new Error('Network error reaching MoSPI login endpoint.');
    err.status = 502;
    err.publicMessage = 'Unable to connect to https://api.mospi.gov.in right now.';
    throw err;
  }

  if (!res.ok) {
    cachedToken = null;
    tokenExpiresAt = 0;
    const err = new Error(`MoSPI login failed with HTTP ${res.status}`);
    err.status = 502;
    err.publicMessage = 'MoSPI login failed. Verify MOSPI_EMAIL and MOSPI_PASSWORD in server/.env.';
    throw err;
  }

  const data = await res.json();
  const token = data?.token || data?.access_token || data?.data?.token;
  if (!token) {
    const err = new Error('MoSPI login response did not include an access token.');
    err.status = 502;
    err.publicMessage = 'Unexpected login response from MoSPI API.';
    throw err;
  }

  // MoSPI tokens typically expire in ~15 minutes; refresh proactively at 12 minutes.
  cachedToken = token;
  tokenExpiresAt = Date.now() + 12 * 60 * 1000;
  return cachedToken;
}

export async function fetchMospiCPI({
  endpoint = 'group',
  baseYear = '2012',
  year = '2024,2025',
  month = '',
  stateCode = '',
  sector = '',
} = {}) {
  const safeBase = /^\d{4}$/.test(String(baseYear)) ? String(baseYear) : '2012';
  const safeYear = /^[0-9,]{4,40}$/.test(String(year)) ? String(year) : '2024,2025';
  const safeMonth = /^[0-9,]{0,30}$/.test(String(month)) ? String(month) : '';
  const safeState = /^[0-9,]{0,20}$/.test(String(stateCode)) ? String(stateCode) : '';
  const safeSector = /^[0-9,]{0,10}$/.test(String(sector)) ? String(sector) : '';

  const path = endpoint === 'item' ? '/api/cpi/getItemIndex' : '/api/cpi/getCPIIndex';
  const params = new URLSearchParams();
  params.set('base_year', safeBase);
  if (safeYear) params.set('year', safeYear);
  if (safeMonth) params.set('month', safeMonth);
  if (safeState) params.set('state_code', safeState);
  if (safeSector) params.set('sector', safeSector);

  const cacheKey = `${path}?${params.toString()}`;
  const cached = cpiCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < env.mospiCacheTtlMs) {
    return { ...cached.data, fromCache: true };
  }

  const token = await getAccessToken(false);

  const callUpstream = async (bearer) =>
    fetch(`${env.mospiBaseUrl}${path}?${params.toString()}`, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${bearer}`,
      },
    });

  let upstream = await callUpstream(token);

  // Retry once on expired token
  if (upstream.status === 401) {
    const freshToken = await getAccessToken(true);
    upstream = await callUpstream(freshToken);
  }

  if (!upstream.ok) {
    const err = new Error(`MoSPI CPI request failed with HTTP ${upstream.status}`);
    err.status = upstream.status === 429 ? 429 : 502;
    err.publicMessage =
      upstream.status === 429
        ? 'MoSPI API rate limit reached. Please retry shortly.'
        : `MoSPI CPI endpoint returned HTTP ${upstream.status}. Check parameter codes against official metadata.`;
    throw err;
  }

  const json = await upstream.json();
  const rows = Array.isArray(json)
    ? json
    : Array.isArray(json?.data)
      ? json.data
      : Array.isArray(json?.records)
        ? json.records
        : [];

  const payload = {
    source: 'MoSPI eSankhyiki Official API (api.mospi.gov.in)',
    endpoint: path,
    baseYear: safeBase,
    yearFilter: safeYear,
    fetchedAt: new Date().toISOString(),
    count: rows.length,
    records: rows,
  };

  cpiCache.set(cacheKey, { ts: Date.now(), data: payload });
  return { ...payload, fromCache: false };
}
