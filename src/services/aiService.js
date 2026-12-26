/**
 * PocketSaathi AI Service
 * 1) Attempts secure backend proxy POST /api/ai/chat (which calls Google GenAI SDK with GEMINI_API_KEY).
 * 2) Falls back cleanly to a smart local JavaScript financial knowledge base (honestly badged as Local Mode).
 * Never exposes API keys in frontend code. Never requests OTP/PIN/passwords/card details.
 */

import { formatINR } from '../utils/financeMath.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';
function buildLocalReply(question, lang = 'en', calcContext = {}) {
  const q = (question || '').toLowerCase();

  // Safety refusal / protection if user mentions sharing OTP/PIN
  if (SENSITIVE_PATTERN.test(q) && /\b(my|here|is|share|verify|send)\b|\d{4,6}/i.test(q)) {
    return {
      text: `⚠️ Safety Alert! Please NEVER share your OTP, UPI PIN, ATM PIN, CVV, password, or card number with anyone — including PocketSaathi AI or anyone claiming to be a bank.

If someone just asked you for an OTP/PIN:
• Stop immediately and disconnect the call.
• If money was deducted, call 1930 (National Cyber Crime Helpline) and report at cybercrime.gov.in.`,
      followUps: ['How do UPI scams work?', 'What is the 1930 helpline?'],
      suggestedRoute: 'safety',
      source: 'local',
    };
  }

  // Personalized calculator-aware explanation when user asks about "my" numbers
  if (/\b(my|loan|emi|interest|repay)\b/.test(q) && calcContext.loan) {
    const l = calcContext.loan;
    return {
      text: `Here is a simple breakdown of your current Loan Lab numbers:

• Loan Amount: ${formatINR(l.principal)} at ${l.rate}% for ${l.years} years
• Monthly EMI: ${formatINR(l.emi)}
• Total Interest: ${formatINR(l.totalInterest)}
• Total Repayment: ${formatINR(l.totalPayment)}

What this means: For every ₹100 you pay back, roughly ₹${l.interestRatio.toFixed(0)} goes toward interest and ₹${(100 - l.interestRatio).toFixed(0)} reduces your actual loan.

Tip: Try adding even ₹2,000 extra per month in the Loans Lab to see how many months and rupees of interest you can cut! (Educational estimate only — confirm final terms with your bank.)`,
      followUps: ['How does reducing balance EMI work?', 'What is a good credit score?', 'Explain compounding'],
      suggestedRoute: 'loans',
      source: 'local',
    };
  }

  if (/\b(my budget|budget|saving|50\/30\/20|emergency)\b/.test(q)) {
    const b = calcContext.budget;
    const personal = b
      ? `\n\nFrom your Savings Lab: On ${formatINR(b.income)} monthly income, you spend ${formatINR(b.totalExpenses)} and save ${formatINR(b.monthlySavings)} (${b.savingsRate.toFixed(1)}%). A 6-month emergency fund target is ${formatINR(b.emergencyTarget)}.`
      : '';
    return {
      text: `Smart budgeting keeps your money stress-free! The easiest starter rule is 50 / 30 / 20:
• 50% Needs: Rent, groceries, electricity, travel, education.
• 30% Wants: Movies, eating out, shopping, OTT apps.
• 20% Savings: Emergency fund, RD/FD, or long-term goals.

Example: On ₹30,000 income → ₹15,000 Needs, ₹9,000 Wants, ₹6,000 Savings.${personal}

Try moving savings to a separate account right on payday so you aren't tempted to spend it.`,
      followUps: ['Explain emergency fund', 'FD vs RD difference', 'Explain my investment'],
      suggestedRoute: 'savings',
      source: 'local',
    };
  }

  if (/\b(sip|mutual fund|invest|compound|stock|gold|bond)\b/.test(q)) {
    const inv = calcContext.investment;
    const personal = inv
      ? `\n\nYour Investment Studio snapshot: ${formatINR(inv.monthlySIP)}/month + ${formatINR(inv.initialAmount)} lump sum for ${inv.years} yrs at ${inv.annualReturn}% (hypothetical) → Invested ${formatINR(inv.totalInvested)}, Estimated Value ${formatINR(inv.estimatedValue)}.`
      : '';
    return {
      text: `Investing helps your money grow faster than rising prices (inflation).

• SIP (Systematic Investment Plan): Invest a small fixed amount every month in a mutual fund. You don't need lakhs to start!
• Compounding: You earn returns on your money AND on past returns — creating a long-term snowball effect.
• Simple Rule: Higher potential returns always carry higher risk (e.g., equity vs FD/govt bonds).${personal}

Important: Mutual fund and stock returns are market-linked and NOT guaranteed. Always treat calculator projections as hypothetical illustrations.`,
      followUps: ['How does inflation affect savings?', 'Simple vs compound interest', 'What are scam red flags?'],
      suggestedRoute: 'investments',
      source: 'local',
    };
  }

  if (/\b(inflation|price|purchasing power|gdp|repo|economy)\b/.test(q)) {
    const inf = calcContext.inflation;
    const personal = inf
      ? `\n\nYour Inflation Lab snapshot: An item costing ${formatINR(inf.currentPrice)} today at ${inf.inflationRate}% (hypothetical) could cost ${formatINR(inf.futurePrice)} in ${inf.years} years. Today's ${formatINR(inf.currentPrice)} would only have the buying power of ${formatINR(inf.purchasingPower)}.`
      : '';
    return {
      text: `Inflation simply means everyday items get slightly costlier over time, so ₹100 buys less than it did years ago.

Example: At 6% yearly inflation, a ₹1,000 grocery basket becomes about ₹1,791 in 10 years.

What ordinary people can do:
• Don't keep all long-term savings idle in low-interest cash forever.
• Compare any return against inflation ("Real Return = Return − Inflation").
• Track rising goals like education & healthcare separately.${personal}

Note: Scenario sliders are hypothetical learning tools, not official government statistics.`,
      followUps: ['Explain SIP and compounding', 'Explain tax regimes', 'How does Repo Rate work?'],
      suggestedRoute: 'inflation',
      source: 'local',
    };
  }

  if (/\b(tax|regime|gst|tds|80c|salary|itr|bill|challan)\b/.test(q)) {
    const tx = calcContext.tax;
    const personal = tx
      ? `\n\nYour Tax Hub snapshot (${tx.financialYear}): On ${formatINR(tx.gross)} income, New Regime est. tax is ${formatINR(tx.newTax)} vs Old Regime ${formatINR(tx.oldTax)}.`
      : '';
    return {
      text: `Understanding taxes doesn't have to be scary:

• Income Tax (Two Regimes): New Regime gives lower slab rates with simpler filing and ₹75,000 standard deduction (salaried). Old Regime has higher rates but allows deductions like 80C, 80D, and HRA.
• GST (Goods & Services Tax): Included in most purchases (typically 5%, 12%, 18%, or 28%), split evenly as CGST + SGST within a state.
• TDS: Tax deducted at source by an employer or bank before paying you.${personal}

For official filing and latest circulars, always verify at incometax.gov.in or consult a qualified tax professional.`,
      followUps: ['Explain Old vs New Regime', 'How do I pay electricity bills safely?', 'Explain my budget'],
      suggestedRoute: 'tax',
      source: 'local',
    };
  }

  if (/\b(upi|neft|rtgs|imps|bank|account|atm|bsbd|zero balance|debit|credit)\b/.test(q)) {
    return {
      text: `Quick guide to Indian digital banking & transfers:

• UPI: Instant 24×7 QR/phone transfers (best for daily ₹10–₹1,00,000 payments). Free for regular users.
• IMPS: Instant 24×7 bank-to-bank using Account No. + IFSC (up to ₹5 lakh).
• NEFT: Works 24×7 in half-hourly batches, no min/max RBI cap.
• RTGS: Instant high-value transfers (minimum ₹2 lakh).
• Zero-Balance Account (BSBD): Great for students and first-time users — no minimum balance penalty!

Golden Safety Rule: You ONLY enter your UPI PIN to SEND money, never to receive money.`,
      followUps: ['How do UPI scams work?', 'Explain credit score', 'What is an emergency fund?'],
      suggestedRoute: 'banking',
      source: 'local',
    };
  }

  if (/\b(scam|fraud|phishing|cyber|1930|fake|loan app|kyc)\b/.test(q)) {
    return {
      text: `Stay one step ahead of financial scammers! Top red flags:
1. "Enter UPI PIN / scan QR to receive money" → Always a scam.
2. Panic deadlines ("Account blocked tonight! Call this mobile number").
3. "Guaranteed double money in 15 days" on WhatsApp/Telegram.
4. Asking you to install screen-sharing apps (AnyDesk / TeamViewer) or share OTPs.

If you ever lose money to cyber fraud in India:
• Call 1930 immediately (National Cyber Crime Helpline).
• File a complaint at cybercrime.gov.in right away.
• Block your card/UPI through your official bank app.`,
      followUps: ['Test me with scam scenarios', 'Banking & UPI safety basics'],
      suggestedRoute: 'safety',
      source: 'local',
    };
  }

  if (/\b(currency|exchange|usd|dollar|eur|inr|forex|rate)\b/.test(q)) {
    return {
      text: `Currency exchange rates tell you how much of one country's money equals another (for example, how many Indian Rupees equal 1 US Dollar).

When you convert money at a bank or airport, they also often add a small markup fee. In PocketSaathi's Currency Converter:
• When the secure backend proxy is connected, it fetches live rates from ExchangeRate-API with the actual update date.
• In offline mode, you can type any exchange rate yourself (clearly labeled as a User-Provided Estimate).`,
      followUps: ['Explain inflation', 'Explain my investment'],
      suggestedRoute: 'currency',
      source: 'local',
    };
  }

  // Friendly language-aware fallback
  const langNote =
    lang === 'te'
      ? '(ప్రస్తుతం లోకల్ ఎడ్యుకేషనల్ మోడ్‌లో ఉంది — లైవ్ జెమిని కోసం బ్యాకెండ్ కీని జోడించవచ్చు.)\n\n'
      : lang === 'ta'
        ? '(தற்போது உள்ளூர் கற்றல் முறையில் இயங்குகிறது.)\n\n'
        : lang === 'hi'
          ? '(अभी लोकल नॉलेज मोड सक्रिय है — लाइव Gemini के लिए बैकएंड कुंजी जोड़ें।)\n\n'
          : '';

  return {
    text: `${langNote}Great question! I'm currently running in Local Knowledge Mode (no external AI key connected yet), so I can give you clear, step-by-step lessons on:
• "Explain my loan" or "How does EMI work?"
• "Explain my budget" or "50/30/20 rule"
• "What is SIP & compounding?"
• "How does inflation affect my savings?"
• "Old vs New tax regime & GST"
• "UPI vs NEFT vs RTGS vs IMPS"
• "How to spot UPI & OTP scams"

Pick one of the quick buttons below or ask in your own words!`,
    followUps: ['Explain my loan', 'Explain my budget', 'What is SIP?', 'How to spot UPI scams?'],
    suggestedRoute: null,
    source: 'local',
  };
}

export async function checkBackendHealth() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2000);
    const res = await fetch('https://pocketsaathi2-0.onrender.com/api/health', { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return { ok: false, geminiConfigured: false };
    return await res.json();
  } catch {
    return { ok: false, geminiConfigured: false };
  }
}

export async function askPocketSaathiAI({ message, lang = 'en', calcContext = {}, history = [] }) {
  // Attempt secure backend endpoint first (with fast timeout so offline UX stays snappy)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);
    const res = await fetch('https://pocketsaathi2-0.onrender.com/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message,
        lang,
        calcContext,
        history: history.slice(-6).map((m) => ({ role: m.role, text: m.text })),
      }),
    });
    clearTimeout(timer);

    if (res.ok) {
      const data = await res.json();
      if (data?.reply) {
        return {
          text: data.reply,
          followUps: data.followUps || ['Explain another topic', 'Compare scenarios'],
          suggestedRoute: data.suggestedRoute || null,
          source: 'gemini',
          model: data.model || 'Gemini',
        };
      }
    }
  } catch {
    // Expected when running static frontend without optional Node backend proxy.
  }

  // Honest fallback to local knowledge base
  await new Promise((r) => setTimeout(r, 320));
  return buildLocalReply(message, lang, calcContext);
}
