import { generateFinancialReply } from '../services/geminiService.js';

export async function handleChat(req, res, next) {
  try {
    const { message, lang = 'en', calcContext = {}, history = [], previousInteractionId = null } =
      req.body || {};

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      const err = new Error('Message is required.');
      err.status = 400;
      throw err;
    }
    if (message.length > 1500) {
      const err = new Error('Message is too long (maximum 1500 characters).');
      err.status = 400;
      throw err;
    }

    const result = await generateFinancialReply({
      message,
      lang,
      calcContext,
      history,
      previousInteractionId,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}
