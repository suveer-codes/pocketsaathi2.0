/**
 * PocketSaathi 2.0 — Rich Educational Content
 * Quizzes, Scam Scenarios, Money Life Simulator, Payment Rails & Utility Guides.
 */

export const QUIZ_TOPICS = [
  {
    id: 'banking',
    title: 'Banking & UPI Basics',
    route: 'banking',
    questions: [
      {
        q: 'When someone sends you money on UPI, do you need to enter your UPI PIN?',
        options: [
          'Yes, always enter PIN to receive money',
          'No! PIN is ONLY entered to send money',
          'Only if the amount is above ₹500',
          'Only on weekends',
        ],
        correct: 1,
        explanation:
          'Golden rule of UPI: Receiving money never requires a PIN. If anyone asks you to enter a PIN to "receive a refund or prize," it is a scam!',
      },
      {
        q: 'Which account type lets first-time users bank with zero minimum balance?',
        options: ['Current Account', 'BSBD (Basic Savings Bank Deposit)', 'Margin Account', 'NRI Account'],
        correct: 1,
        explanation:
          'BSBD accounts (including Jan Dhan accounts) require ₹0 minimum balance and give essential free banking services.',
      },
      {
        q: 'Which transfer system works instantly 24×7 for small & medium bank transfers via account number + IFSC?',
        options: ['Cheque clearing', 'IMPS', 'Demand Draft', 'Postal Order'],
        correct: 1,
        explanation:
          'IMPS (Immediate Payment Service) transfers funds immediately 24×7 up to ₹5 lakh using bank details or MMID.',
      },
    ],
  },
  {
    id: 'savings',
    title: 'Savings & Budgeting',
    route: 'savings',
    questions: [
      {
        q: 'In the 50/30/20 rule, what does the 20% stand for?',
        options: ['Shopping & Movies', 'Rent & Food', 'Savings & Investments', 'Taxes'],
        correct: 2,
        explanation: '50% goes to Needs, 30% to Wants, and at least 20% to Savings/Debt repayment/Goals.',
      },
      {
        q: 'Where is the BEST place to keep an emergency fund?',
        options: [
          'Crypto tokens',
          'Savings account or sweep-in FD (safe & liquid)',
          'Lending to a friend',
          'High-risk penny stocks',
        ],
        correct: 1,
        explanation: 'Emergency money must be safe and available quickly when an unexpected expense hits.',
      },
      {
        q: 'If you earn ₹20,000 and spend ₹16,500 each month, what is your savings rate?',
        options: ['10%', '17.5%', '22%', '35%'],
        correct: 1,
        explanation: 'Savings = ₹20,000 − ₹16,500 = ₹3,500. Savings rate = (3,500 ÷ 20,000) × 100 = 17.5%.',
      },
    ],
  },
  {
    id: 'loans',
    title: 'Loans & Credit Score',
    route: 'loans',
    questions: [
      {
        q: 'If you increase your loan tenure from 5 years to 10 years, what happens?',
        options: [
          'Monthly EMI drops, but total interest paid rises sharply',
          'Both EMI and total interest drop',
          'Total interest stays exactly the same',
          'Loan becomes interest-free',
        ],
        correct: 0,
        explanation:
          'Longer duration spreads repayment over more months (lower EMI), so interest keeps running on the balance longer!',
      },
      {
        q: 'What is generally considered a strong credit (CIBIL) score?',
        options: ['Below 450', '500–580', '750 and above', 'Exactly 100'],
        correct: 2,
        explanation: 'A score of 750+ signals timely repayment habits and helps qualify for better loan terms.',
      },
      {
        q: 'Paying only the "Minimum Amount Due" on a credit card means:',
        options: [
          'No interest is charged',
          'Heavy interest is charged on the remaining unpaid balance',
          'Your limit doubles automatically',
          'The bank forgives the rest',
        ],
        correct: 1,
        explanation: 'Credit cards can charge 36%–42% yearly interest on unpaid balances! Always pay the Total Amount Due.',
      },
    ],
  },
  {
    id: 'investments',
    title: 'Investments & Compounding',
    route: 'investments',
    questions: [
      {
        q: 'Why is compound interest called a "snowball"?',
        options: [
          'It only works in winter',
          'You earn interest on BOTH your original money and previous interest',
          'It removes all risk from stocks',
          'It charges extra bank fees',
        ],
        correct: 1,
        explanation: 'Reinvested gains generate new gains every year, making long-term growth accelerate!',
      },
      {
        q: 'Which investment statement is TRUE?',
        options: [
          'A WhatsApp group guaranteeing 30% monthly profit is safe',
          'Mutual fund SIPs guarantee fixed returns like FDs',
          'Higher potential return usually comes with higher risk',
          'You need ₹1 lakh minimum to start investing',
        ],
        correct: 2,
        explanation: 'Any promise of "guaranteed huge returns" is a classic red flag for fraud. Risk and return always move together.',
      },
    ],
  },
  {
    id: 'inflation',
    title: 'Inflation & Economy',
    route: 'inflation',
    questions: [
      {
        q: 'If prices rise by 6% per year and your savings account pays 3%, your real purchasing power:',
        options: ['Increases by 3%', 'Decreases by roughly 3% per year', 'Stays unchanged', 'Doubles in 5 years'],
        correct: 1,
        explanation: 'When inflation is higher than your interest rate, the same money buys slightly less each year.',
      },
      {
        q: 'What does RBI mainly adjust to influence borrowing rates and control inflation?',
        options: ['Train ticket prices', 'Repo Rate', 'Mobile recharge plans', 'Movie prices'],
        correct: 1,
        explanation: 'The Repo Rate is the rate at which banks borrow from the RBI; higher repo rates generally raise loan EMIs and cool inflation.',
      },
    ],
  },
  {
    id: 'safety',
    title: 'Cyber Safety & Scams',
    route: 'safety',
    questions: [
      {
        q: 'What is the official National Cyber Crime Helpline number in India?',
        options: ['1000', '1930', '1234', '9999'],
        correct: 1,
        explanation: 'If you lose money to an online financial scam, immediately call 1930 and report at cybercrime.gov.in!',
      },
      {
        q: 'An SMS says: "Your KYC expires tonight! Click http://bit.ly/bank-kyc-fix to avoid block." What should you do?',
        options: [
          'Click fast and enter OTP',
          'Forward it to friends',
          'Ignore/delete it and check directly via your official bank app or branch',
          'Reply with your PAN number',
        ],
        correct: 2,
        explanation: 'Banks never send urgent shortened links threatening same-day account blocks to collect OTPs or passwords.',
      },
    ],
  },
];

export const SCAM_SCENARIOS = [
  {
    id: 'scam1',
    channel: 'WhatsApp Message',
    sender: 'Unknown Buyer (+91 98XXX)',
    message:
      '"Hello sir, I want to buy your old sofa for ₹8,000. I sent a QR code — please scan it and enter your UPI PIN to receive ₹8,000 into your bank account."',
    isScam: true,
    redFlags: [
      'Claims you must scan a QR code and enter your PIN to RECEIVE money.',
      'In reality, entering your UPI PIN ALWAYS sends money OUT of your account.',
      'Common OLX / marketplace buyer fraud tactic.',
    ],
    safeAction: 'Never scan a QR code or enter a PIN to receive money. Block and report the number.',
  },
  {
    id: 'scam2',
    channel: 'SMS Alert',
    sender: 'VM-BANKUP',
    message:
      '"Dear Customer, electricity will be disconnected tonight at 9:30 PM because your previous bill was not updated. Call officer immediately at 81XXXXXX02."',
    isScam: true,
    redFlags: [
      'Creates panic with a tonight disconnection deadline.',
      'Asks you to call a random personal mobile number instead of an official helpline.',
      'Often followed by asking you to install screen-sharing apps (AnyDesk/TeamViewer).',
    ],
    safeAction: 'Verify bill status only on your official electricity board app/website or BBPS.',
  },
  {
    id: 'scam3',
    channel: 'Official App Notification',
    sender: 'Your Bank Official App',
    message:
      '"Statement Alert: Your savings account monthly e-statement for last month is ready. Log in via your official mobile app to view it. We never ask for OTP/PIN."',
    isScam: false,
    redFlags: [
      'Contains NO suspicious external links or phone numbers.',
      'Does NOT create panic or ask for OTP, PIN, password, or CVV.',
      'Reminds you to use the official app directly.',
    ],
    safeAction: 'Safe message! Open your bank app directly from your phone home screen to read the statement.',
  },
  {
    id: 'scam4',
    channel: 'Telegram Group Invite',
    sender: 'VIP Stock Tips 🚀',
    message:
      '"Double your money in 15 days! Guaranteed 200% profit on our special institutional IPO app. Send ₹10,000 via UPI to our agent to unlock VIP returns!"',
    isScam: true,
    redFlags: [
      'Promises "guaranteed" unrealistic returns (double in 15 days).',
      'Asks you to send money to a personal UPI ID instead of a SEBI-registered broker.',
      'Fake profit screenshots are easily edited.',
    ],
    safeAction: 'Report & leave the group. Only invest through SEBI-registered platforms.',
  },
  {
    id: 'scam5',
    channel: 'Phone Call',
    sender: 'Fake Bank Support',
    message:
      '"Sir, we noticed an unauthorized ₹49,000 charge on your card! To cancel it right now, quickly read out the 6-digit OTP that just arrived on your phone."',
    isScam: true,
    redFlags: [
      'Uses fear of a huge fake transaction to rush you.',
      'Real bank staff NEVER ask for OTP, CVV, ATM PIN, or internet banking password.',
      'Giving the OTP actually AUTHORIZES the scammer’s real transaction!',
    ],
    safeAction: 'Hang up immediately and call the official customer care number printed on the back of your card.',
  },
  {
    id: 'scam6',
    channel: 'College Scholarship Email',
    sender: 'scholarship@official-help-gov.in.xyz',
    message:
      '"Congratulations! You won a ₹50,000 student grant. Pay a ₹1,200 refundable registration fee via this link within 2 hours to claim."',
    isScam: true,
    redFlags: [
      'Fake lookalike domain ending in ".in.xyz" instead of ".gov.in".',
      'Genuine government scholarships never ask for upfront registration fees via private links.',
      '2-hour countdown pressure.',
    ],
    safeAction: 'Check only official portals like scholarships.gov.in.',
  },
];

export const PAYMENT_RAILS = [
  {
    id: 'UPI',
    name: 'UPI',
    full: 'Unified Payments Interface',
    timing: 'Instant (24×7)',
    limit: 'Up to ₹1 lakh/day (varies by bank; higher for tax/edu/health)',
    cost: 'Free (standard P2P/P2M)',
    bestFor: 'Small everyday shops, bills, friends, QR payments',
    minAmount: 1,
    maxAmount: 100000,
  },
  {
    id: 'IMPS',
    name: 'IMPS',
    full: 'Immediate Payment Service',
    timing: 'Instant (24×7)',
    limit: 'Up to ₹5 lakh per transaction',
    cost: '₹0 to ₹15 + GST (bank dependent)',
    bestFor: 'Urgent bank-to-bank transfers using account + IFSC',
    minAmount: 1,
    maxAmount: 500000,
  },
  {
    id: 'NEFT',
    name: 'NEFT',
    full: 'National Electronic Funds Transfer',
    timing: 'Half-hourly batches (24×7)',
    limit: 'No minimum or maximum RBI limit',
    cost: 'Free online for savings accounts',
    bestFor: 'Routine rent, fees, business payments of any size',
    minAmount: 1,
    maxAmount: Infinity,
  },
  {
    id: 'RTGS',
    name: 'RTGS',
    full: 'Real-Time Gross Settlement',
    timing: 'Instant 1-by-1 (24×7)',
    limit: 'Minimum ₹2,00,000 (no upper cap)',
    cost: 'Free online for savings accounts',
    bestFor: 'High-value urgent transfers (property, car, tuition)',
    minAmount: 200000,
    maxAmount: Infinity,
  },
];

export const GOVT_BILL_GUIDES = [
  {
    title: 'Electricity Bill',
    steps: ['Find your Consumer/Service Number on an old bill', 'Open BBPS / official state DISCOM portal or trusted UPI app', 'Verify name & amount before entering UPI PIN', 'Save the PDF receipt'],
    tip: 'Never trust SMS numbers threatening tonight disconnection.',
  },
  {
    title: 'Water Bill',
    steps: ['Note your CAN / Connection ID', 'Select your municipal water board on official portal or BBPS', 'Check billing cycle & late fee', 'Download acknowledgement'],
    tip: 'Set a calendar reminder 3 days before due date to avoid penalties.',
  },
  {
    title: 'Property Tax',
    steps: ['Keep your PTIN / Assessment Number ready', 'Visit your city municipal corporation ".gov.in" website', 'Verify rebate window (many cities give 5% early-bird rebate)', 'Pay & download official tax receipt'],
    tip: 'Always double-check the URL ends in ".gov.in".',
  },
  {
    title: 'Gas Cylinder / Piped Gas',
    steps: ['Use your 17-digit LPG ID or BP Number', 'Select Indane / HP / Bharat Gas or piped gas provider', 'Confirm booking subsidy details if eligible', 'Pay only inside official portal/UPI app'],
    tip: 'Never pay extra cash "delivery tips" above the printed receipt.',
  },
  {
    title: 'Mobile & Broadband',
    steps: ['Double-check the 10-digit number or landline/fiber ID', 'Compare annual vs monthly plans (often saves 10–15%)', 'Turn off unused OTT auto-renewals', 'Save transaction confirmation'],
    tip: 'Review auto-pay mandates every 3 months in your UPI app.',
  },
  {
    title: 'Traffic Challan',
    steps: ['Visit the official Parivahan portal (echallan.parivahan.gov.in)', 'Enter Vehicle No. or Challan No. + Captcha', 'Verify photo evidence & violation date', 'Pay online only on the official ".gov.in" site'],
    tip: 'Fake challan SMS links are very common — verify independently.',
  },
];

export const LIFE_SIM_PERSONAS = [
  {
    id: 'student',
    title: 'College Student',
    badge: '₹8,000 / mo allowance',
    startBalance: 5000,
    monthlyIncome: 8000,
    desc: 'Balance hostel costs, textbooks, fun outings, and your very first savings habit.',
    events: [
      {
        title: 'Month 1: New Phone Craze',
        story: 'A friend buys a ₹45,000 phone on "No-Cost EMI" of ₹3,750/month. Your current phone works fine.',
        options: [
          { label: 'Buy phone on EMI (₹3,750/mo burden)', cashDelta: -3750, savingsDelta: 0, debtDelta: 41250, wisdom: -10, lesson: 'High EMIs consume 47% of your allowance, leaving almost zero room for surprises.' },
          { label: 'Keep current phone & start ₹1,500 SIP/RD', cashDelta: 1500, savingsDelta: 1500, debtDelta: 0, wisdom: 25, lesson: 'Delaying wants frees up money that starts growing for your future!' },
          { label: 'Upgrade accessories only (₹800)', cashDelta: -800, savingsDelta: 700, debtDelta: 0, wisdom: 12, lesson: 'Small mindful treats prevent burnout without creating debt.' },
        ],
      },
      {
        title: 'Month 2: Exam Week & Food Apps',
        story: 'You are tempted to order food delivery twice daily (₹4,200 extra) vs cooking/mess food (₹1,200).',
        options: [
          { label: 'Order delivery every day (-₹4,200)', cashDelta: -4200, savingsDelta: 0, debtDelta: 0, wisdom: -8, lesson: 'Small ₹180 food orders silently drain thousands every month.' },
          { label: 'Eat mess food + 1 weekend treat (-₹1,600)', cashDelta: -1600, savingsDelta: 1000, debtDelta: 0, wisdom: 20, lesson: 'Planned treats keep budgets realistic and sustainable.' },
        ],
      },
      {
        title: 'Month 3: WhatsApp Part-Time Task Scam',
        story: 'A message promises ₹3,000/day for liking YouTube videos — just send ₹1,500 as a "security deposit."',
        options: [
          { label: 'Send ₹1,500 to test it', cashDelta: -1500, savingsDelta: 0, debtDelta: 0, wisdom: -20, lesson: 'Classic task scam! Real jobs pay you — they never ask you to deposit money.' },
          { label: 'Block & report immediately', cashDelta: 0, savingsDelta: 500, debtDelta: 0, wisdom: 30, lesson: 'Spotting scams saved both your money and bank details!' },
        ],
      },
      {
        title: 'Month 4: Unexpected Laptop Repair',
        story: 'Your laptop battery dies right before a project submission. Repair costs ₹3,200.',
        options: [
          { label: 'Use emergency savings (-₹3,200)', cashDelta: -1000, savingsDelta: -2200, debtDelta: 0, wisdom: 20, lesson: 'This is exactly what an emergency fund is built for — zero panic!' },
          { label: 'Take instant illegal loan app (₹3,200 @ high fees)', cashDelta: -600, savingsDelta: 0, debtDelta: 5500, wisdom: -25, lesson: 'Unregulated loan apps charge huge hidden fees and harass contacts.' },
        ],
      },
      {
        title: 'Month 5: Freelance Project Bonus',
        story: 'You earn ₹4,000 helping a local shop design a poster!',
        options: [
          { label: 'Save 70% (₹2,800) + Enjoy 30% (₹1,200)', cashDelta: 1200, savingsDelta: 2800, debtDelta: 0, wisdom: 30, lesson: 'Balanced windfall habit: reward yourself AND grow your safety net!' },
          { label: 'Spend all ₹4,000 on a party', cashDelta: 0, savingsDelta: 0, debtDelta: 0, wisdom: -5, lesson: 'Enjoying wins is fine, but saving part of extra income accelerates goals.' },
        ],
      },
    ],
  },
  {
    id: 'professional',
    title: 'First-Job Professional',
    badge: '₹45,000 / mo salary',
    startBalance: 25000,
    monthlyIncome: 45000,
    desc: 'Navigate your first salary, credit cards, taxes, SIP investing, and lifestyle creep.',
    events: [
      {
        title: 'Month 1: First Salary Hits!',
        story: '₹45,000 just arrived in your bank account. How will you set up your monthly flow?',
        options: [
          { label: 'Automate 20% (₹9,000) to Emergency Fund + SIP on payday', cashDelta: 6000, savingsDelta: 9000, debtDelta: 0, wisdom: 30, lesson: 'Pay yourself first! Automation makes saving effortless.' },
          { label: 'Spend freely & save whatever is left', cashDelta: 2000, savingsDelta: 1500, debtDelta: 0, wisdom: -5, lesson: 'Most people have almost nothing left when saving comes last.' },
        ],
      },
      {
        title: 'Month 2: Credit Card Bill Arrives',
        story: 'Your card bill is ₹18,000. The app shows "Minimum Due: ₹900" in bright green.',
        options: [
          { label: 'Pay Minimum Due (₹900)', cashDelta: -900, savingsDelta: 0, debtDelta: 17100, wisdom: -25, lesson: 'Trap! Credit cards charge ~36–42% annual interest on unpaid balances.' },
          { label: 'Pay Full Amount Due (₹18,000)', cashDelta: -18000, savingsDelta: 2000, debtDelta: 0, wisdom: 28, lesson: 'Paying in full gives you interest-free convenience AND builds a 750+ CIBIL score!' },
        ],
      },
      {
        title: 'Month 3: Tax Regime Choice',
        story: 'HR asks you to pick Old vs New Tax Regime before investing in deductions.',
        options: [
          { label: 'Compare both regimes with actual deductions first', cashDelta: 3500, savingsDelta: 3500, debtDelta: 0, wisdom: 25, lesson: 'A 2-minute comparison saves real rupees every financial year.' },
          { label: 'Pick randomly because coworkers did', cashDelta: -2500, savingsDelta: 0, debtDelta: 0, wisdom: -8, lesson: 'Everyone’s salary and deductions differ — always verify your own numbers.' },
        ],
      },
      {
        title: 'Month 4: Market Drops 8%',
        story: 'Your mutual fund SIP shows a temporary red loss of ₹1,400.',
        options: [
          { label: 'Panic sell everything immediately', cashDelta: -1400, savingsDelta: -5000, debtDelta: 0, wisdom: -20, lesson: 'Selling in panic turns a temporary dip into a permanent loss.' },
          { label: 'Stay calm & continue long-term SIP', cashDelta: 0, savingsDelta: 7000, debtDelta: 0, wisdom: 30, lesson: 'During dips, your monthly SIP buys more units for the long run.' },
        ],
      },
      {
        title: 'Month 5: Year-End Bonus (₹25,000)',
        story: 'You receive a performance bonus of ₹25,000!',
        options: [
          { label: 'Clear any debt, invest ₹18,000 & enjoy ₹7,000', cashDelta: 7000, savingsDelta: 18000, debtDelta: -10000, wisdom: 30, lesson: 'Using bonuses to strengthen your foundation builds lasting wealth.' },
          { label: 'Book luxury weekend trip (₹28,000)', cashDelta: -3000, savingsDelta: 0, debtDelta: 3000, wisdom: -10, lesson: 'Spending more than a bonus resets your progress.' },
        ],
      },
    ],
  },
  {
    id: 'family',
    title: 'Young Family',
    badge: '₹75,000 / mo combined',
    startBalance: 80000,
    monthlyIncome: 75000,
    desc: 'Balance household bills, education inflation, health emergencies, and home loan choices.',
    events: [
      {
        title: 'Step 1: Home Loan Offer',
        story: 'Bank offers 15 years (higher EMI, lower total interest) vs 25 years (lower EMI, much higher interest).',
        options: [
          { label: '15-year plan + manageable budget', cashDelta: 2000, savingsDelta: 10000, debtDelta: 0, wisdom: 25, lesson: 'Shorter loan tenure saves lakhs in total interest if EMI fits comfortably.' },
          { label: '25-year plan & spend the difference', cashDelta: 6000, savingsDelta: 0, debtDelta: 400000, wisdom: -12, lesson: 'Lower EMI feels nice today but quietly doubles interest over decades.' },
        ],
      },
      {
        title: 'Step 2: Medical Surprise',
        story: 'A sudden hospital visit costs ₹45,000.',
        options: [
          { label: 'Emergency fund + Health insurance cover', cashDelta: -5000, savingsDelta: -5000, debtDelta: 0, wisdom: 30, lesson: 'Health insurance protects years of family savings from one bill.' },
          { label: 'No cover — borrow on personal loan', cashDelta: -2000, savingsDelta: 0, debtDelta: 45000, wisdom: -20, lesson: 'Medical bills are the #1 cause of unplanned family debt.' },
        ],
      },
      {
        title: 'Step 3: Child’s College Fund',
        story: 'Education inflation is rising faster than general inflation (~8–10% illustrative).',
        options: [
          { label: 'Start dedicated monthly SIP early', cashDelta: -8000, savingsDelta: 12000, debtDelta: 0, wisdom: 30, lesson: 'Time + compounding helps beat steep future education costs.' },
          { label: 'Wait 8 more years to start', cashDelta: 0, savingsDelta: 0, debtDelta: 0, wisdom: -12, lesson: 'Waiting forces you to save almost 2–3× more every month later.' },
        ],
      },
    ],
  },
  {
    id: 'business',
    title: 'Small Business Owner',
    badge: '₹60,000 / mo shop profit',
    startBalance: 50000,
    monthlyIncome: 60000,
    desc: 'Separate shop money from home money, manage cash flow, GST bills, and digital QR safety.',
    events: [
      {
        title: 'Step 1: Mixing Money',
        story: 'All customer UPI payments land in your personal family account.',
        options: [
          { label: 'Open dedicated Current Account & track shop profit', cashDelta: 0, savingsDelta: 8000, debtDelta: 0, wisdom: 30, lesson: 'Separating business & personal accounts reveals true profit and eases loans.' },
          { label: 'Keep everything mixed in one account', cashDelta: -5000, savingsDelta: 0, debtDelta: 0, wisdom: -10, lesson: 'Mixed cash hides losses and makes taxes messy.' },
        ],
      },
      {
        title: 'Step 2: Busy Shop QR Check',
        story: 'A rushed customer shows a payment "success screenshot" on their phone without waiting.',
        options: [
          { label: 'Verify payment in YOUR own bank/soundbox app first', cashDelta: 4500, savingsDelta: 4500, debtDelta: 0, wisdom: 30, lesson: 'Fake UPI screenshot apps are common — always trust your own bank alert/soundbox!' },
          { label: 'Hand over goods just seeing their screen', cashDelta: -4500, savingsDelta: 0, debtDelta: 0, wisdom: -22, lesson: 'Screenshots can be forged in seconds.' },
        ],
      },
      {
        title: 'Step 3: Slow Season Buffer',
        story: 'Sales usually drop 30% during monsoon months.',
        options: [
          { label: 'Build a 3-month shop cash buffer in peak season', cashDelta: 2000, savingsDelta: 12000, debtDelta: 0, wisdom: 28, lesson: 'A reserve keeps rent and supplier bills paid smoothly without high-cost loans.' },
          { label: 'Expand aggressively on short-term credit', cashDelta: -10000, savingsDelta: 0, debtDelta: 30000, wisdom: -12, lesson: 'Fixed EMIs hurt badly when seasonal revenue dips.' },
        ],
      },
    ],
  },
  {
    id: 'firsttimer',
    title: 'First-Time Banking User',
    badge: '₹18,000 / mo income',
    startBalance: 4000,
    monthlyIncome: 18000,
    desc: 'Learn safe ATM use, zero-balance accounts, spotting OTP fraud, and saving your first ₹10,000.',
    events: [
      {
        title: 'Step 1: Choosing Your First Account',
        story: 'You want to deposit cash safely without risking minimum-balance penalties.',
        options: [
          { label: 'Open a BSBD Zero-Balance Savings Account', cashDelta: 0, savingsDelta: 2500, debtDelta: 0, wisdom: 30, lesson: 'BSBD accounts protect beginners from surprise shortfall fees.' },
          { label: 'Open a premium account with ₹10,000 minimum balance', cashDelta: -1800, savingsDelta: 0, debtDelta: 0, wisdom: -10, lesson: 'Always match account type to the balance you actually keep.' },
        ],
      },
      {
        title: 'Step 2: Stranger at the ATM',
        story: 'While withdrawing cash, a friendly stranger offers to "help" and asks for your 4-digit PIN.',
        options: [
          { label: 'Cover keypad & politely refuse — ask bank guard if stuck', cashDelta: 0, savingsDelta: 2000, debtDelta: 0, wisdom: 30, lesson: 'Never share your ATM PIN or let strangers hold your card.' },
          { label: 'Hand over card & tell PIN', cashDelta: -6000, savingsDelta: 0, debtDelta: 0, wisdom: -25, lesson: 'Card-swap fraud happens in 2 seconds when strangers see your PIN.' },
        ],
      },
      {
        title: 'Step 3: Saving Your First ₹10,000',
        story: 'You keep cash under the mattress vs depositing in a Recurring Deposit (RD).',
        options: [
          { label: 'Save ₹1,500/mo in a safe bank RD', cashDelta: 1500, savingsDelta: 5000, debtDelta: 0, wisdom: 28, lesson: 'Safe bank deposits protect cash from theft and earn steady interest!' },
          { label: 'Keep idle cash hidden at home', cashDelta: 0, savingsDelta: 1000, debtDelta: 0, wisdom: 0, lesson: 'Cash at home earns 0% interest and carries theft/damage risk.' },
        ],
      },
    ],
  },
];
