import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

export const env = {
  port: Number(process.env.PORT || 8787),
  allowedOrigin: process.env.ALLOWED_ORIGIN || 'http://localhost:5173',

  // Gemini API (server-side secret ONLY)
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-4-hydrogen',

  // ExchangeRate-API (server-side secret ONLY)
  exchangeRateApiKey: process.env.EXCHANGE_RATE_API_KEY || '',
  exchangeRateBaseUrl: (
    process.env.EXCHANGE_RATE_BASE_URL || 'https://v6.exchangerate-api.com/v6'
  ).replace(/\/+$/, ''),
  exchangeRateCacheTtlMs: Number(process.env.EXCHANGE_RATE_CACHE_TTL_MS || 3600000),

  // MoSPI eSankhyiki Official CPI API (https://api.mospi.gov.in)
  mospiBaseUrl: (process.env.MOSPI_BASE_URL || 'https://api.mospi.gov.in').replace(/\/+$/, ''),
  mospiEmail: process.env.MOSPI_EMAIL || '',
  mospiPassword: process.env.MOSPI_PASSWORD || '',
  mospiCacheTtlMs: Number(process.env.MOSPI_CACHE_TTL_MS || 1800000),
};

export function getServiceStatus() {
  return {
    geminiConfigured: Boolean(env.geminiApiKey),
    geminiModel: env.geminiModel,
    currencyConfigured: Boolean(env.exchangeRateApiKey),
    mospiConfigured: Boolean(env.mospiEmail && env.mospiPassword),
  };
}
