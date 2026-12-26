/**
 * Daily Financial Literacy Tips & Unlockable Achievement Badges
 */

export const DAILY_TIPS = [
  {
    id: 'tip-50-30-20',
    category: 'Budgeting',
    title: 'Pay Yourself First',
    body: 'Treat savings like a fixed bill. Move at least 20% of your income to savings right when you receive it, before casual spending starts.',
  },
  {
    id: 'tip-emergency-fund',
    category: 'Safety Net',
    title: 'Build a 3–6 Month Cushion',
    body: 'An emergency fund in a liquid savings account or sweep-in FD prevents you from taking high-interest personal loans during sudden medical or job events.',
  },
  {
    id: 'tip-upi-pin',
    category: 'Cyber Safety',
    title: 'PIN Is Never for Receiving Money',
    body: 'You NEVER need to enter your UPI PIN, OTP, or scan a QR code to receive money. If someone asks you to do that, it is a scam.',
  },
  {
    id: 'tip-compound-interest',
    category: 'Investing',
    title: 'Time Beats Timing',
    body: 'Starting a ₹2,000/month SIP at age 20 often builds far more wealth than starting ₹5,000/month at age 35 because compounding accelerates in later years.',
  },
  {
    id: 'tip-credit-score',
    category: 'Loans & Credit',
    title: 'Keep Credit Utilization Under 30%',
    body: 'If your credit card limit is ₹1,00,000, try to keep monthly spending below ₹30,000 and pay the full bill on time to protect a 750+ CIBIL score.',
  },
  {
    id: 'tip-inflation',
    category: 'Economy',
    title: 'Check Real Return, Not Just Return',
    body: 'If a deposit earns 6% interest while inflation is 6%, your real growth in purchasing power is close to 0%. Always compare returns against inflation.',
  },
  {
    id: 'tip-prepayment',
    category: 'Loans & Credit',
    title: 'One Extra EMI Cuts Years of Debt',
    body: 'Paying even one extra EMI every year on a long-term home loan reduces the principal early and can save lakhs of rupees in total interest.',
  },
  {
    id: 'tip-1930',
    category: 'Cyber Safety',
    title: 'Save Helpline 1930',
    body: 'If you ever fall victim to an online financial fraud in India, call 1930 immediately or report on cybercrime.gov.in within the golden hour to freeze funds.',
  },
];

export const ACHIEVEMENTS = [
  {
    id: 'first-login',
    title: 'Welcome Aboard',
    desc: 'Created your PocketSaathi learning account.',
    icon: 'Rocket',
    color: 'teal',
    check: (state) => Boolean(state.profile?.isSignedIn),
  },
  {
    id: 'lab-explorer',
    title: 'Lab Explorer',
    desc: 'Visited 5 or more interactive labs.',
    icon: 'Compass',
    color: 'sky',
    check: (state) => (state.visitedModules?.length || 0) >= 5,
  },
  {
    id: 'goal-setter',
    title: 'Goal Setter',
    desc: 'Added at least 1 financial goal.',
    icon: 'Target',
    color: 'green',
    check: (state) => (state.goals?.length || 0) >= 1,
  },
  {
    id: 'expense-tracker',
    title: 'Smart Tracker',
    desc: 'Logged 3 or more daily transactions.',
    icon: 'Wallet',
    color: 'amber',
    check: (state) => (state.expenses?.length || 0) >= 3,
  },
  {
    id: 'quiz-whiz',
    title: 'Quiz Starter',
    desc: 'Completed at least 1 knowledge quiz.',
    icon: 'GraduationCap',
    color: 'teal',
    check: (state) => Object.keys(state.quizScores || {}).length >= 1,
  },
  {
    id: 'scam-defender',
    title: 'Scam Defender',
    desc: 'Checked 3+ safety checklist items.',
    icon: 'ShieldCheck',
    color: 'green',
    check: (state) => (state.safetyChecklist?.length || 0) >= 3,
  },
  {
    id: 'tip-reader',
    title: 'Daily Learner',
    desc: 'Read 3 or more daily money tips.',
    icon: 'Lightbulb',
    color: 'amber',
    check: (state) => (state.tipsRead?.length || 0) >= 3,
  },
  {
    id: 'xp-master',
    title: 'Rising Scholar',
    desc: 'Earned 200+ learning XP.',
    icon: 'Trophy',
    color: 'navy',
    check: (state) => (state.xp || 0) >= 200,
  },
];
