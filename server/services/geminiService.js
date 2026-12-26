import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

const LANG_MAP = {
  en: 'English',
  te: 'Telugu',
  ta: 'Tamil',
  hi: 'Hindi',
};

let client = null;
function getClient() {
  if (!env.geminiApiKey) return null;
  if (!client) {
    client = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return client;
}

export async function generateFinancialReply({
  message,
  lang = 'en',
  calcContext = {},
  history = [],
  previousInteractionId = null,
}) {
  const ai = getClient();
  if (!ai) {
    const err = new Error('GEMINI_API_KEY is not configured on the backend server.');
    err.status = 503;
    throw err;
  }

  const languageName = LANG_MAP[lang] || 'English';
  const systemInstruction = `You are PocketSaathi AI, a friendly, beginner-focused personal financial learning assistant.
Rules:
- Reply in simple, clear ${languageName}.
- Use practical everyday Indian examples (students, rural & urban families, first-time banking users).
- Explain any relevant numbers from the user's current calculators clearly when asked.
- Provide financial education ONLY — never guarantee investment returns or act as a certified financial, legal, or tax adviser.
- NEVER request OTPs, UPI PINs, ATM PINs, CVVs, passwords, or bank credentials. Immediately warn the user if they try to share any.
- Direct users to official sources (RBI, SEBI, incometax.gov.in, cybercrime.gov.in, helpline 1930) for important decisions.
- Keep responses concise, structured with bullet points, and suggest 1–2 helpful next topics to explore.`;

  const safeContext = JSON.stringify(calcContext || {}).slice(0, 3500);
  let promptInput = message.trim();

  if (!previousInteractionId) {
    const transcript = Array.isArray(history)
      ? history
          .slice(-6)
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${String(m.text || '').slice(0, 400)}`)
          .join('\n')
      : '';
    promptInput = `User calculator snapshot (for context):\n${safeContext}\n\n${
      transcript ? `Recent conversation:\n${transcript}\n\n` : ''
    }User question: ${message.trim()}`;
  } else {
    promptInput = `Updated calculator snapshot:\n${safeContext}\n\nUser question: ${message.trim()}`;
  }

  try {
    const interaction = await ai.interactions.create({
      model: env.geminiModel,
      input: promptInput,
      system_instruction: systemInstruction,
      ...(previousInteractionId ? { previous_interaction_id: previousInteractionId } : {}),
    });

    const reply =
      interaction?.output_text?.trim() ||
      'I could not generate an answer right now. Please rephrase your question and try again.';

    return {
      reply,
      model: env.geminiModel,
      interactionId: interaction?.id || null,
      source: 'gemini',
    };
  } catch (cause) {
    const err = new Error('Unable to reach Gemini API right now.');
    err.status = cause?.status === 429 ? 429 : 502;
    err.publicMessage =
      err.status === 429
        ? 'Gemini API rate limit reached. Please wait a moment and try again.'
        : 'Unable to reach Gemini API right now. Please check GEMINI_API_KEY and network access.';
    throw err;
  }
}
