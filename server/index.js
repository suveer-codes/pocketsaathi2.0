/**
 * PocketSaathi 2.0 — Secure Backend Proxy Server
 * Keeps GEMINI_API_KEY, EXCHANGE_RATE_API_KEY, and MoSPI credentials strictly server-side.
 *
 * Endpoints:
 *   GET  /api/health
 *   POST /api/ai/chat
 *   GET  /api/currency/latest?base=INR
 *   GET  /api/currency/convert?from=INR&to=USD&amount=1000
 *   GET  /api/mospi/cpi?endpoint=group&base_year=2012&year=2024,2025
 */

import express from 'express';
import cors from 'cors';
import { env, getServiceStatus } from './config/env.js';
import { securityHeaders, errorHandler } from './middleware/security.js';
import apiRoutes from './routes/api.js';

const app = express();

app.use(securityHeaders);
app.use(
  cors({
    origin: env.allowedOrigin.split(',').map((o) => o.trim()),
    methods: ['GET', 'POST'],
  })
);
app.use(express.json({ limit: '100kb' }));

app.use('/api', apiRoutes);

app.use((_req, res) => {
  res.status(404).json({ error: 'API route not found.' });
});

app.use(errorHandler);

app.listen(env.port, () => {
  const status = getServiceStatus();
  console.log(`PocketSaathi 2.0 backend running at http://localhost:${env.port}`);
  console.log(`  Gemini API configured:       ${status.geminiConfigured} (${status.geminiModel})`);
  console.log(`  ExchangeRate-API configured: ${status.currencyConfigured}`);
  console.log(`  MoSPI CPI configured:        ${status.mospiConfigured}`);
});
