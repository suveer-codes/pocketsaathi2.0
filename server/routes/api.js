import { Router } from 'express';
import { getServiceStatus } from '../config/env.js';
import { createRateLimiter } from '../middleware/security.js';
import { handleChat } from '../controllers/aiController.js';
import { handleLatest, handleConvert } from '../controllers/currencyController.js';
import { handleGetCPI } from '../controllers/mospiController.js';

const router = Router();

const aiLimiter = createRateLimiter({ windowMs: 60_000, max: 20, label: 'ai' });
const dataLimiter = createRateLimiter({ windowMs: 60_000, max: 45, label: 'data' });

router.get('/health', (_req, res) => {
  res.json({
    ok: true,
    timestamp: new Date().toISOString(),
    ...getServiceStatus(),
  });
});

// Gemini AI chatbot proxy
router.post('/ai/chat', aiLimiter, handleChat);

// ExchangeRate-API proxy
router.get('/currency/latest', dataLimiter, handleLatest);
router.get('/currency/convert', dataLimiter, handleConvert);

// MoSPI eSankhyiki official CPI proxy
router.get('/mospi/cpi', dataLimiter, handleGetCPI);

export default router;
