/**
 * PocketSaathi 2.0 — Complete 95-Feature Master Roadmap
 * Every planned feature across all 10 categories is represented cleanly,
 * with honest stage status ('live' = fully interactive in Stage 1, 'stage2' / 'stage3' = upcoming).
 */

export const ROADMAP_CATEGORIES = [
  { id: 'banking', name: '1. Banking & Financial Services', route: 'banking' },
  { id: 'savings', name: '2. Savings & Money Management', route: 'savings' },
  { id: 'investments', name: '3. Investment & Wealth Management', route: 'investments' },
  { id: 'loans', name: '4. Loans & Credit Management', route: 'loans' },
  { id: 'tax', name: '5. Taxation & Government Services', route: 'tax' },
  { id: 'inflation', name: '6. Inflation & Economic Awareness', route: 'inflation' },
  { id: 'safety', name: '7. Financial Scams & Cybersecurity', route: 'safety' },
  { id: 'ai', name: '8. AI-Powered Financial Assistant', route: 'home' },
  { id: 'simulator', name: '9. Interactive Learning & Simulation', route: 'simulator' },
  { id: 'tools', name: '10. Additional Financial Tools', route: 'currency' },
];

export const ROADMAP_95 = [
  // 1. Banking & Financial Services (1-8)
  { id: 1, title: 'Banking Education', cat: 'banking', status: 'live', route: 'banking' },
  { id: 2, title: 'Bank Account Types Guide', cat: 'banking', status: 'live', route: 'banking' },
  { id: 3, title: 'Digital Banking Services', cat: 'banking', status: 'live', route: 'banking' },
  { id: 4, title: 'ATM & Debit Card Education', cat: 'banking', status: 'live', route: 'banking' },
  { id: 5, title: 'Credit Card Education', cat: 'banking', status: 'live', route: 'banking' },
  { id: 6, title: 'UPI, NEFT, RTGS & IMPS Guide', cat: 'banking', status: 'live', route: 'banking' },
  { id: 7, title: 'Banking Charges Calculator', cat: 'banking', status: 'live', route: 'banking' },
  { id: 8, title: 'Digital Banking Safety', cat: 'banking', status: 'live', route: 'banking' },

  // 2. Savings & Money Management (9-16)
  { id: 9, title: 'Smart Savings Planner', cat: 'savings', status: 'live', route: 'savings' },
  { id: 10, title: 'Monthly Budget Planner', cat: 'savings', status: 'live', route: 'savings' },
  { id: 11, title: 'Expense Tracker', cat: 'savings', status: 'live', route: 'expenses' },
  { id: 12, title: 'Savings Goal Calculator', cat: 'savings', status: 'live', route: 'savings' },
  { id: 13, title: 'Emergency Fund Planner', cat: 'savings', status: 'live', route: 'savings' },
  { id: 14, title: 'Recurring Deposit Calculator', cat: 'savings', status: 'live', route: 'savings' },
  { id: 15, title: 'Fixed Deposit Calculator', cat: 'savings', status: 'live', route: 'savings' },
  { id: 16, title: '50/30/20 Budget Planner', cat: 'savings', status: 'live', route: 'savings' },

  // 3. Investment & Wealth Management (17-26)
  { id: 17, title: 'Investment Learning Center', cat: 'investments', status: 'live', route: 'investments' },
  { id: 18, title: 'Stock Market Education', cat: 'investments', status: 'live', route: 'investments' },
  { id: 19, title: 'Mutual Fund Education', cat: 'investments', status: 'live', route: 'investments' },
  { id: 20, title: 'SIP Calculator', cat: 'investments', status: 'live', route: 'investments' },
  { id: 21, title: 'Compound Interest Calculator', cat: 'investments', status: 'live', route: 'investments' },
  { id: 22, title: 'Simple Interest Calculator', cat: 'investments', status: 'live', route: 'investments' },
  { id: 23, title: 'Gold Investment Education', cat: 'investments', status: 'live', route: 'investments' },
  { id: 24, title: 'Bonds & Govt Securities Education', cat: 'investments', status: 'live', route: 'investments' },
  { id: 25, title: 'Risk & Return Simulator', cat: 'investments', status: 'live', route: 'investments' },
  { id: 26, title: 'Investment Growth Simulator', cat: 'investments', status: 'live', route: 'investments' },

  // 4. Loans & Credit Management (27-36)
  { id: 27, title: 'Loan Education', cat: 'loans', status: 'live', route: 'loans' },
  { id: 28, title: 'Personal Loan Calculator', cat: 'loans', status: 'live', route: 'loans' },
  { id: 29, title: 'Education Loan Calculator', cat: 'loans', status: 'live', route: 'loans' },
  { id: 30, title: 'Home Loan Calculator', cat: 'loans', status: 'live', route: 'loans' },
  { id: 31, title: 'Vehicle Loan Calculator', cat: 'loans', status: 'live', route: 'loans' },
  { id: 32, title: 'EMI Calculator', cat: 'loans', status: 'live', route: 'loans' },
  { id: 33, title: 'Loan Comparison Simulator', cat: 'loans', status: 'live', route: 'loans' },
  { id: 34, title: 'Credit Score Education', cat: 'loans', status: 'live', route: 'loans' },
  { id: 35, title: 'Loan Repayment Planner', cat: 'loans', status: 'live', route: 'loans' },
  { id: 36, title: 'Debt Management Planner', cat: 'loans', status: 'stage2', route: 'loans' },

  // 5. Taxation & Government Services (37-50)
  { id: 37, title: 'Income Tax Calculator', cat: 'tax', status: 'live', route: 'tax' },
  { id: 38, title: 'Income Tax Education', cat: 'tax', status: 'live', route: 'tax' },
  { id: 39, title: 'Tax Regime Comparison', cat: 'tax', status: 'live', route: 'tax' },
  { id: 40, title: 'GST Education & Calculator', cat: 'tax', status: 'live', route: 'tax' },
  { id: 41, title: 'TDS Education', cat: 'tax', status: 'live', route: 'tax' },
  { id: 42, title: 'Tax Deduction Awareness', cat: 'tax', status: 'live', route: 'tax' },
  { id: 43, title: 'Government Scheme Information', cat: 'tax', status: 'stage2', route: 'tax' },
  { id: 44, title: 'Electricity Bill Payment Guide', cat: 'tax', status: 'live', route: 'tax' },
  { id: 45, title: 'Water Bill Payment Guide', cat: 'tax', status: 'live', route: 'tax' },
  { id: 46, title: 'Property Tax Payment Guide', cat: 'tax', status: 'live', route: 'tax' },
  { id: 47, title: 'Gas Bill Payment Guide', cat: 'tax', status: 'live', route: 'tax' },
  { id: 48, title: 'Mobile & Internet Bill Guide', cat: 'tax', status: 'live', route: 'tax' },
  { id: 49, title: 'Traffic Challan Payment Guide', cat: 'tax', status: 'live', route: 'tax' },
  { id: 50, title: 'Govt Fee & Utility Payment Guide', cat: 'tax', status: 'live', route: 'tax' },

  // 6. Inflation & Economic Awareness (51-58)
  { id: 51, title: 'Inflation Education', cat: 'inflation', status: 'live', route: 'inflation' },
  { id: 52, title: 'Inflation Calculator', cat: 'inflation', status: 'live', route: 'inflation' },
  { id: 53, title: 'Purchasing Power Calculator', cat: 'inflation', status: 'live', route: 'inflation' },
  { id: 54, title: 'Cost of Living Calculator', cat: 'inflation', status: 'live', route: 'inflation' },
  { id: 55, title: 'Future Expense Estimator', cat: 'inflation', status: 'live', route: 'inflation' },
  { id: 56, title: 'Economic Awareness Dashboard', cat: 'inflation', status: 'live', route: 'inflation' },
  { id: 57, title: 'Interest Rate Education', cat: 'inflation', status: 'live', route: 'inflation' },
  { id: 58, title: 'GDP & Economy Learning', cat: 'inflation', status: 'live', route: 'inflation' },

  // 7. Financial Scams & Cybersecurity (59-68)
  { id: 59, title: 'UPI Scam Awareness', cat: 'safety', status: 'live', route: 'safety' },
  { id: 60, title: 'Phishing Scam Detection', cat: 'safety', status: 'live', route: 'safety' },
  { id: 61, title: 'OTP Fraud Awareness', cat: 'safety', status: 'live', route: 'safety' },
  { id: 62, title: 'Fake Investment Scam Awareness', cat: 'safety', status: 'live', route: 'safety' },
  { id: 63, title: 'Credit Card Fraud Awareness', cat: 'safety', status: 'live', route: 'safety' },
  { id: 64, title: 'Loan App Scam Awareness', cat: 'safety', status: 'live', route: 'safety' },
  { id: 65, title: 'Job & Online Payment Scam', cat: 'safety', status: 'live', route: 'safety' },
  { id: 66, title: 'Fake Banking Message Awareness', cat: 'safety', status: 'live', route: 'safety' },
  { id: 67, title: 'Cybersecurity Safety Quiz', cat: 'safety', status: 'live', route: 'safety' },
  { id: 68, title: 'Scam Scenario Simulator', cat: 'safety', status: 'live', route: 'safety' },

  // 8. AI-Powered Financial Assistant (69-74)
  { id: 69, title: 'AI Financial Assistant', cat: 'ai', status: 'live', route: 'home' },
  { id: 70, title: 'Personalized Financial Learning', cat: 'ai', status: 'live', route: 'learning' },
  { id: 71, title: 'AI-Based Concept Explanation', cat: 'ai', status: 'live', route: 'home' },
  { id: 72, title: 'Financial FAQ Assistant', cat: 'ai', status: 'live', route: 'home' },
  { id: 73, title: 'Multilingual AI Support', cat: 'ai', status: 'live', route: 'settings' },
  { id: 74, title: 'Personalized Recommendations', cat: 'ai', status: 'live', route: 'learning' },

  // 9. Interactive Learning & Simulation (75-82)
  { id: 75, title: 'Money Life Simulator', cat: 'simulator', status: 'live', route: 'simulator' },
  { id: 76, title: 'Real-Life Budgeting Scenarios', cat: 'simulator', status: 'live', route: 'simulator' },
  { id: 77, title: 'Investment Risk Simulator', cat: 'simulator', status: 'live', route: 'investments' },
  { id: 78, title: 'Loan Decision Simulator', cat: 'simulator', status: 'live', route: 'loans' },
  { id: 79, title: 'Tax Planning Scenarios', cat: 'simulator', status: 'stage2', route: 'tax' },
  { id: 80, title: 'Financial Knowledge Quizzes', cat: 'simulator', status: 'live', route: 'learning' },
  { id: 81, title: 'Interactive Financial Challenges', cat: 'simulator', status: 'stage2', route: 'learning' },
  { id: 82, title: 'Learning Progress Tracker', cat: 'simulator', status: 'live', route: 'learning' },

  // 10. Additional Financial Tools (83-95)
  { id: 83, title: 'Currency Converter', cat: 'tools', status: 'live', route: 'currency' },
  { id: 84, title: 'Financial Goal Tracker', cat: 'tools', status: 'live', route: 'goals' },
  { id: 85, title: 'Salary & Take-Home Calculator', cat: 'tools', status: 'stage2', route: 'tax' },
  { id: 86, title: 'Retirement Savings Calculator', cat: 'tools', status: 'stage2', route: 'investments' },
  { id: 87, title: 'Pension Education (NPS/EPF/APY)', cat: 'tools', status: 'stage3', route: 'learning' },
  { id: 88, title: 'Insurance Education', cat: 'tools', status: 'stage3', route: 'learning' },
  { id: 89, title: 'Health Insurance Calculator', cat: 'tools', status: 'stage3', route: 'learning' },
  { id: 90, title: 'Life Insurance Education', cat: 'tools', status: 'stage3', route: 'learning' },
  { id: 91, title: 'Net Worth Calculator', cat: 'tools', status: 'stage2', route: 'savings' },
  { id: 92, title: 'Financial Document Checklist', cat: 'tools', status: 'stage3', route: 'banking' },
  { id: 93, title: 'Financial Calendar & Reminders', cat: 'tools', status: 'stage3', route: 'savings' },
  { id: 94, title: 'Business Finance Education', cat: 'tools', status: 'stage3', route: 'learning' },
  { id: 95, title: 'Small Business P&L Calculator', cat: 'tools', status: 'stage3', route: 'learning' },
];
