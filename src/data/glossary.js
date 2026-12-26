/**
 * PocketSaathi 2.0 — Beginner-Friendly Financial Glossary
 * Every term provides: Simple Definition, Real-Life Example, Impact on Ordinary People, Tip, and Mini-FAQ.
 */

export const GLOSSARY = {
  emi: {
    term: 'EMI (Equated Monthly Installment)',
    short: 'A fixed monthly payment you make to repay a loan over time.',
    example:
      'If you buy a ₹1,00,000 scooter with a loan, instead of paying ₹1,00,000 today, you pay about ₹3,227 every month for 3 years. Each payment pays a bit of the loan plus interest.',
    impact:
      'A smaller monthly EMI feels comfortable, but stretching the loan for more years quietly increases the total interest you pay.',
    tip: 'Keep all your total EMIs below 30–35% of your monthly take-home income.',
    faq: {
      q: 'Does interest stay the same every month?',
      a: 'No! In a reducing-balance loan, early EMIs pay mostly interest, while later EMIs repay mostly your actual loan amount.',
    },
  },
  compounding: {
    term: 'Compound Interest',
    short: 'Earning interest not only on your own money, but also on the interest you already earned.',
    example:
      'If ₹10,000 earns 10% in Year 1, you get ₹1,000 (total ₹11,000). In Year 2, you earn 10% on ₹11,000 — that is ₹1,100, not ₹1,000. Over 20 years, that snowball grows massive!',
    impact:
      'Starting early matters more than starting big. Conversely, compounding works against you on credit card debt.',
    tip: 'Give your investments time — the biggest growth usually happens in the later years.',
    faq: {
      q: 'What is the Rule of 72?',
      a: 'Divide 72 by your yearly interest rate to roughly estimate how many years it takes to double your money (e.g., 72 ÷ 8% ≈ 9 years).',
    },
  },
  sip: {
    term: 'SIP (Systematic Investment Plan)',
    short: 'Investing a small fixed amount regularly (like every month) into a mutual fund.',
    example:
      'Just like setting aside ₹1,000 every month in a recurring deposit, a SIP invests ₹1,000 automatically on a chosen date — buying more units when prices dip and fewer when prices rise.',
    impact:
      'You don’t need lakhs to start investing, and you build a habit without trying to guess the "best day" in the stock market.',
    tip: 'Never stop a good SIP just because the market falls for a few months; match SIPs to long-term goals (5+ years).',
    faq: {
      q: 'Are SIP returns guaranteed?',
      a: 'No. Mutual fund returns move up and down with the market. Simulator numbers are hypothetical illustrations.',
    },
  },
  inflation: {
    term: 'Inflation',
    short: 'The gradual rise in prices of everyday goods and services, making each rupee buy less over time.',
    example:
      'If a family grocery basket costs ₹1,000 today and inflation is 6% per year, the same basket could cost about ₹1,790 in 10 years.',
    impact:
      'Keeping all your savings idle in cash or a 3% account can slowly shrink your real purchasing power if prices rise at 6%.',
    tip: 'Compare any investment return against inflation — what matters is your "real return" (Return minus Inflation).',
    faq: {
      q: 'Is 6% inflation guaranteed every year?',
      a: 'No, actual inflation changes yearly based on food, fuel, and economic conditions. We let you test different hypothetical scenarios.',
    },
  },
  budget503020: {
    term: '50 / 30 / 20 Budget Rule',
    short: 'A simple starting guide: 50% for Needs, 30% for Wants, and at least 20% for Savings.',
    example:
      'On a ₹30,000 monthly income: ₹15,000 for rent, groceries, bills & travel (Needs); ₹9,000 for eating out, movies & shopping (Wants); ₹6,000 for emergency fund & goals (Savings).',
    impact:
      'It gives instant clarity without tracking 50 tiny categories. If your Needs are 70%, focus first on growing income or trimming fixed costs.',
    tip: 'Treat savings like a bill — move your 20% on payday before spending on wants.',
    faq: {
      q: 'What if I am a student or earn less?',
      a: 'Even saving 5% or ₹500 a month builds the habit. Adjust the rule to fit your life stage.',
    },
  },
  cibil: {
    term: 'Credit Score (e.g., CIBIL Score)',
    short: 'A 3-digit number (300 to 900) that tells banks how reliably you repay loans and credit card bills.',
    example:
      'Paying every EMI and full credit card bill on time pushes your score above 750 — helping you get faster approvals and lower loan interest rates.',
    impact:
      'A low score can lead to loan rejections or much costlier interest rates for homes, vehicles, or education loans.',
    tip: 'Pay full credit card bills on time (not just the minimum due) and keep card usage below 30% of the limit.',
    faq: {
      q: 'Does checking my own score reduce it?',
      a: 'No! Checking your own score is a "soft check" and never lowers your score.',
    },
  },
  upi: {
    term: 'UPI (Unified Payments Interface)',
    short: 'India’s instant 24×7 mobile payment system connecting bank accounts directly via a UPI ID or QR code.',
    example:
      'Scan a vegetable vendor’s QR code, enter ₹40 and your UPI PIN, and the money reaches their bank account in seconds — free for regular person-to-merchant payments.',
    impact:
      'It makes small everyday payments effortless and reduces the need to carry cash, especially for students and small shops.',
    tip: 'Golden Rule: You ONLY enter your UPI PIN to SEND money — NEVER to RECEIVE money!',
    faq: {
      q: 'What if money gets deducted but fails?',
      a: 'Usually the bank auto-reverses it within 1–3 working days. Raise a complaint inside your UPI app or with your bank using the transaction ID.',
    },
  },
  taxRegime: {
    term: 'Old vs New Tax Regime',
    short: 'Two different ways to calculate your annual income tax in India — you can choose the one that saves you more.',
    example:
      'New Regime offers lower slab rates and a simpler process (with fewer deductions). Old Regime has higher slab rates, but lets you subtract deductions like 80C, 80D, and HRA.',
    impact:
      'Choosing the wrong regime can mean paying thousands of rupees extra in tax every year.',
    tip: 'Always compare both regimes side by side with your actual deductions before filing.',
    faq: {
      q: 'Is standard deduction available in New Regime?',
      a: 'Yes, salaried employees get a ₹75,000 standard deduction under the New Regime (FY 2024-25 & FY 2025-26).',
    },
  },
  emergencyFund: {
    term: 'Emergency Fund',
    short: 'Safe, easily accessible money kept ONLY for sudden surprises like medical bills, job loss, or urgent repairs.',
    example:
      'If your family needs ₹25,000 per month for essentials, a 6-month emergency fund means keeping ₹1,50,000 in a savings account or sweep-in FD.',
    impact:
      'It stops you from taking high-interest personal loans or falling for predatory loan apps when life surprises you.',
    tip: 'Build a small ₹10,000 starter cushion first, then grow it steadily to 6 months of expenses.',
    faq: {
      q: 'Should I put my emergency fund in stocks?',
      a: 'No! Stocks can drop right when you need cash. Use safe, liquid options like savings accounts or short-term FDs.',
    },
  },
};
