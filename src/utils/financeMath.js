/**
 * PocketSaathi 2.0 — Core Financial Formulas Engine
 * Pure JavaScript functions with zero hardcoded outputs.
 * All results respond immediately to user inputs and handle edge cases (e.g., 0% rate).
 */

export const safeNum = (val, fallback = 0) => {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
};

export const clamp = (val, min, max) => Math.min(max, Math.max(min, safeNum(val, min)));

export function formatINR(amount, maxFractionDigits = 0) {
  const n = safeNum(amount, 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: maxFractionDigits,
    minimumFractionDigits: 0,
  }).format(n);
}

export function formatCompactINR(amount) {
  const n = safeNum(amount, 0);
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
  if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
  if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}k`;
  return `${sign}₹${Math.round(abs)}`;
}

export function formatCurrency(amount, currency = 'INR', maxFractionDigits = 2) {
  const n = safeNum(amount, 0);
  try {
    return new Intl.NumberFormat(currency === 'INR' ? 'en-IN' : 'en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: currency === 'JPY' ? 0 : maxFractionDigits,
    }).format(n);
  } catch {
    return `${currency} ${n.toFixed(maxFractionDigits)}`;
  }
}

/* ==========================================================================
   1. Reducing-Balance Loan & EMI Calculator (+ Prepayment & Amortization)
   ========================================================================== */
export function calculateLoan({
  principal = 500000,
  annualRate = 10.5,
  years = 5,
  extraMonthly = 0,
}) {
  const P = Math.max(0, safeNum(principal));
  const r = Math.max(0, safeNum(annualRate)) / 12 / 100;
  const totalMonths = Math.max(1, Math.round(safeNum(years) * 12));
  const extra = Math.max(0, safeNum(extraMonthly));

  // Base EMI without prepayment
  const baseEMI =
    r === 0
      ? P / totalMonths
      : (P * r * Math.pow(1 + r, totalMonths)) / (Math.pow(1 + r, totalMonths) - 1);

  const baseTotalPayment = baseEMI * totalMonths;
  const baseTotalInterest = Math.max(0, baseTotalPayment - P);

  // Full amortization schedule (with optional extra monthly prepayment)
  let balance = P;
  let totalInterestPaid = 0;
  let totalPaid = 0;
  const monthlySchedule = [];
  const yearlyMap = new Map();

  let month = 0;
  const maxIter = totalMonths + 120; // safety guard
  while (balance > 0.5 && month < maxIter) {
    month += 1;
    const interest = balance * r;
    const plannedPrincipal = baseEMI - interest + extra;
    const actualPrincipal = Math.min(balance, Math.max(0, plannedPrincipal));
    const payment = actualPrincipal + interest;
    balance = Math.max(0, balance - actualPrincipal);
    totalInterestPaid += interest;
    totalPaid += payment;

    monthlySchedule.push({
      month,
      year: Math.ceil(month / 12),
      emi: payment,
      principal: actualPrincipal,
      interest,
      balance,
    });

    const yr = Math.ceil(month / 12);
    const prev = yearlyMap.get(yr) || {
      year: `Yr ${yr}`,
      yearNum: yr,
      principal: 0,
      interest: 0,
      balance: 0,
    };
    prev.principal += actualPrincipal;
    prev.interest += interest;
    prev.balance = balance;
    yearlyMap.set(yr, prev);
  }

  // Also compute baseline balance curve for prepayment comparison
  let baseBal = P;
  const baselineYearly = new Map();
  for (let m = 1; m <= totalMonths; m += 1) {
    const intM = baseBal * r;
    const prinM = Math.min(baseBal, baseEMI - intM);
    baseBal = Math.max(0, baseBal - prinM);
    const yr = Math.ceil(m / 12);
    baselineYearly.set(yr, baseBal);
  }

  const yearlySchedule = Array.from(yearlyMap.values()).map((row) => ({
    ...row,
    principal: Math.round(row.principal),
    interest: Math.round(row.interest),
    balance: Math.round(row.balance),
    baselineBalance: Math.round(baselineYearly.get(row.yearNum) ?? 0),
  }));

  const interestSaved = Math.max(0, baseTotalInterest - totalInterestPaid);
  const monthsSaved = Math.max(0, totalMonths - month);

  return {
    principal: P,
    baseEMI,
    totalMonths,
    actualMonths: month,
    totalInterest: totalInterestPaid,
    totalPayment: totalPaid,
    baseTotalInterest,
    baseTotalPayment,
    interestSaved,
    monthsSaved,
    interestRatio: totalPaid > 0 ? (totalInterestPaid / totalPaid) * 100 : 0,
    principalRatio: totalPaid > 0 ? (P / totalPaid) * 100 : 0,
    monthlySchedule,
    yearlySchedule,
  };
}

/* ==========================================================================
   2. Monthly Budget, 50/30/20, Emergency Fund, FD & RD
   ========================================================================== */
export function calculateBudget({
  income = 45000,
  housing = 12000,
  food = 7500,
  education = 3000,
  transport = 3000,
  shopping = 4500,
  other = 3000,
  emergencyMonths = 6,
  expectedSavingsReturn = 6.5,
}) {
  const inc = Math.max(0, safeNum(income));
  const expensesObj = {
    housing: Math.max(0, safeNum(housing)),
    food: Math.max(0, safeNum(food)),
    education: Math.max(0, safeNum(education)),
    transport: Math.max(0, safeNum(transport)),
    shopping: Math.max(0, safeNum(shopping)),
    other: Math.max(0, safeNum(other)),
  };

  const totalExpenses = Object.values(expensesObj).reduce((a, b) => a + b, 0);
  const monthlySavings = inc - totalExpenses;
  const positiveSavings = Math.max(0, monthlySavings);
  const annualSavings = monthlySavings * 12;
  const savingsRate = inc > 0 ? (monthlySavings / inc) * 100 : 0;

  // 50/30/20 mapping
  const actualNeeds =
    expensesObj.housing + expensesObj.food + expensesObj.education + expensesObj.transport;
  const actualWants = expensesObj.shopping + expensesObj.other;
  const idealNeeds = inc * 0.5;
  const idealWants = inc * 0.3;
  const idealSavings = inc * 0.2;

  const emergencyTarget = totalExpenses * clamp(emergencyMonths, 1, 24);
  const monthsToEmergency =
    positiveSavings > 0 ? Math.ceil(emergencyTarget / positiveSavings) : Infinity;

  // 5-year savings growth projection (with monthly compounding if positive)
  const r = Math.max(0, safeNum(expectedSavingsReturn)) / 12 / 100;
  const growthSeries = [];
  let runningSimple = 0;
  let runningCompound = 0;
  for (let yr = 1; yr <= 5; yr += 1) {
    for (let m = 0; m < 12; m += 1) {
      runningSimple += positiveSavings;
      runningCompound = (runningCompound + positiveSavings) * (1 + r);
    }
    growthSeries.push({
      year: `Yr ${yr}`,
      savedOnly: Math.round(runningSimple),
      withInterest: Math.round(runningCompound),
    });
  }

  return {
    income: inc,
    expenses: expensesObj,
    totalExpenses,
    monthlySavings,
    annualSavings,
    savingsRate,
    actualNeeds,
    actualWants,
    idealNeeds,
    idealWants,
    idealSavings,
    emergencyTarget,
    monthsToEmergency,
    growthSeries,
    breakdownData: [
      { name: 'Housing', value: expensesObj.housing, color: '#0B2545' },
      { name: 'Food', value: expensesObj.food, color: '#0D9488' },
      { name: 'Education', value: expensesObj.education, color: '#0284C7' },
      { name: 'Transport', value: expensesObj.transport, color: '#6366F1' },
      { name: 'Shopping', value: expensesObj.shopping, color: '#F59E0B' },
      { name: 'Other', value: expensesObj.other, color: '#64748B' },
    ].filter((d) => d.value > 0),
    ruleComparison: [
      { bucket: 'Needs (50%)', Ideal: Math.round(idealNeeds), Actual: Math.round(actualNeeds) },
      { bucket: 'Wants (30%)', Ideal: Math.round(idealWants), Actual: Math.round(actualWants) },
      { bucket: 'Savings (20%)', Ideal: Math.round(idealSavings), Actual: Math.round(positiveSavings) },
    ],
  };
}

/** Fixed Deposit (quarterly compounding — standard Indian bank convention) */
export function calculateFD({ principal = 100000, annualRate = 7.1, years = 3 }) {
  const P = Math.max(0, safeNum(principal));
  const r = Math.max(0, safeNum(annualRate)) / 100;
  const t = Math.max(0.25, safeNum(years));
  const n = 4; // quarterly
  const maturity = P * Math.pow(1 + r / n, n * t);
  return {
    invested: P,
    maturity,
    interest: maturity - P,
  };
}

/** Recurring Deposit (quarterly compounding on each monthly deposit) */
export function calculateRD({ monthlyDeposit = 3000, annualRate = 6.8, years = 3 }) {
  const P = Math.max(0, safeNum(monthlyDeposit));
  const r = Math.max(0, safeNum(annualRate)) / 100;
  const months = Math.max(1, Math.round(safeNum(years) * 12));
  let maturity = 0;
  for (let i = 0; i < months; i += 1) {
    const remainingYears = (months - i) / 12;
    maturity += P * Math.pow(1 + r / 4, 4 * remainingYears);
  }
  const invested = P * months;
  return {
    invested,
    maturity,
    interest: maturity - invested,
  };
}

/* ==========================================================================
   3. Investment Growth (SIP + Lump Sum + Simple vs Compound)
   ========================================================================== */
export function calculateInvestment({
  initialAmount = 50000,
  monthlySIP = 5000,
  annualReturn = 12,
  years = 10,
}) {
  const lump = Math.max(0, safeNum(initialAmount));
  const sip = Math.max(0, safeNum(monthlySIP));
  const annualR = Math.max(0, safeNum(annualReturn)) / 100;
  const r = annualR / 12;
  const totalYears = Math.max(1, Math.round(safeNum(years)));

  const yearlyData = [];
  let invested = lump;
  let compoundVal = lump;

  for (let yr = 1; yr <= totalYears; yr += 1) {
    for (let m = 0; m < 12; m += 1) {
      compoundVal = (compoundVal + sip) * (1 + r);
      invested += sip;
    }

    // Simple interest comparison on same invested cash flows
    const lumpSimple = lump * (1 + annualR * yr);
    const monthsElapsed = yr * 12;
    const sipSimple =
      sip * monthsElapsed +
      sip * r * ((monthsElapsed * (monthsElapsed + 1)) / 2);
    const simpleVal = lumpSimple + sipSimple;

    yearlyData.push({
      year: `Yr ${yr}`,
      yearNum: yr,
      invested: Math.round(invested),
      compoundValue: Math.round(compoundVal),
      simpleValue: Math.round(simpleVal),
      gains: Math.round(compoundVal - invested),
    });
  }

  const final = yearlyData[yearlyData.length - 1] || {
    invested: lump,
    compoundValue: lump,
    simpleValue: lump,
    gains: 0,
  };

  return {
    totalInvested: final.invested,
    estimatedValue: final.compoundValue,
    simpleValue: final.simpleValue,
    estimatedGains: final.gains,
    compoundingBonus: Math.max(0, final.compoundValue - final.simpleValue),
    wealthMultiple: final.invested > 0 ? final.compoundValue / final.invested : 1,
    yearlyData,
  };
}

/* ==========================================================================
   4. Inflation & Purchasing Power Simulator
   ========================================================================== */
export function calculateInflation({
  currentPrice = 10000,
  inflationRate = 6,
  years = 10,
  savingsInterestRate = 3.5,
}) {
  const price = Math.max(0, safeNum(currentPrice));
  const inf = Math.max(0, safeNum(inflationRate)) / 100;
  const bankR = Math.max(0, safeNum(savingsInterestRate)) / 100;
  const totalYears = Math.max(1, Math.round(safeNum(years)));

  const yearlyData = [];
  for (let yr = 0; yr <= totalYears; yr += 1) {
    const futurePrice = price * Math.pow(1 + inf, yr);
    const purchasingPower = price / Math.pow(1 + inf, yr);
    const bankNominal = price * Math.pow(1 + bankR, yr);
    const bankReal = bankNominal / Math.pow(1 + inf, yr);

    yearlyData.push({
      year: yr === 0 ? 'Now' : `Yr ${yr}`,
      yearNum: yr,
      futurePrice: Math.round(futurePrice),
      purchasingPower: Math.round(purchasingPower),
      bankNominal: Math.round(bankNominal),
      bankReal: Math.round(bankReal),
    });
  }

  const final = yearlyData[yearlyData.length - 1];
  const powerLossPct = price > 0 ? ((price - final.purchasingPower) / price) * 100 : 0;

  return {
    currentPrice: price,
    futurePrice: final.futurePrice,
    extraNeeded: final.futurePrice - price,
    purchasingPower: final.purchasingPower,
    powerLossPct,
    bankRealValue: final.bankReal,
    realGap: final.bankReal - final.futurePrice,
    yearlyData,
  };
}

/* ==========================================================================
   5. Income Tax Calculator (India — Old vs New Regime Educational Estimate)
   FY 2025-26 (AY 2026-27) & FY 2024-25 (AY 2025-26)
   ========================================================================== */
function computeSlabTax(taxable, slabs) {
  let tax = 0;
  const breakdown = [];
  for (const slab of slabs) {
    if (taxable <= slab.min) break;
    const upper = slab.max === null ? taxable : Math.min(taxable, slab.max);
    const slice = Math.max(0, upper - slab.min);
    const sliceTax = slice * slab.rate;
    tax += sliceTax;
    if (slice > 0) {
      breakdown.push({
        label: slab.label,
        rate: slab.rate * 100,
        amount: Math.round(sliceTax),
        taxableSlice: Math.round(slice),
      });
    }
  }
  return { tax, breakdown };
}

export function calculateIncomeTax({
  annualIncome = 1200000,
  deductions80C = 150000,
  deductions80D = 25000,
  otherDeductions = 0, // HRA / Home Loan Interest / NPS
  financialYear = '2025-26',
  isSalaried = true,
}) {
  const gross = Math.max(0, safeNum(annualIncome));
  const extraDed =
    Math.max(0, safeNum(deductions80C)) +
    Math.max(0, safeNum(deductions80D)) +
    Math.max(0, safeNum(otherDeductions));

  // New Regime slabs
  const newStdDed = isSalaried ? 75000 : 0;
  const newTaxable = Math.max(0, gross - newStdDed);
  const newSlabs =
    financialYear === '2025-26'
      ? [
          { min: 0, max: 400000, rate: 0, label: '₹0–4L (0%)' },
          { min: 400000, max: 800000, rate: 0.05, label: '₹4L–8L (5%)' },
          { min: 800000, max: 1200000, rate: 0.1, label: '₹8L–12L (10%)' },
          { min: 1200000, max: 1600000, rate: 0.15, label: '₹12L–16L (15%)' },
          { min: 1600000, max: 2000000, rate: 0.2, label: '₹16L–20L (20%)' },
          { min: 2000000, max: 2400000, rate: 0.25, label: '₹20L–24L (25%)' },
          { min: 2400000, max: null, rate: 0.3, label: 'Above ₹24L (30%)' },
        ]
      : [
          { min: 0, max: 300000, rate: 0, label: '₹0–3L (0%)' },
          { min: 300000, max: 700000, rate: 0.05, label: '₹3L–7L (5%)' },
          { min: 700000, max: 1000000, rate: 0.1, label: '₹7L–10L (10%)' },
          { min: 1000000, max: 1200000, rate: 0.15, label: '₹10L–12L (15%)' },
          { min: 1200000, max: 1500000, rate: 0.2, label: '₹12L–15L (20%)' },
          { min: 1500000, max: null, rate: 0.3, label: 'Above ₹15L (30%)' },
        ];

  const newRaw = computeSlabTax(newTaxable, newSlabs);
  let newRebate = 0;
  if (financialYear === '2025-26' && newTaxable <= 1200000) {
    newRebate = Math.min(newRaw.tax, 60000);
  } else if (financialYear === '2024-25' && newTaxable <= 700000) {
    newRebate = Math.min(newRaw.tax, 25000);
  }
  const newAfterRebate = Math.max(0, newRaw.tax - newRebate);
  // Marginal relief for FY 2025-26 New Regime just above 12L
  let newFinalBeforeCess = newAfterRebate;
  if (financialYear === '2025-26' && newTaxable > 1200000) {
    const excessIncome = newTaxable - 1200000;
    if (newFinalBeforeCess > excessIncome) {
      newFinalBeforeCess = excessIncome;
    }
  }
  const newCess = newFinalBeforeCess * 0.04;
  const newTotalTax = newFinalBeforeCess + newCess;

  // Old Regime slabs (below 60 yrs general citizen)
  const oldStdDed = isSalaried ? 50000 : 0;
  const oldTaxable = Math.max(0, gross - oldStdDed - extraDed);
  const oldSlabs = [
    { min: 0, max: 250000, rate: 0, label: '₹0–2.5L (0%)' },
    { min: 250000, max: 500000, rate: 0.05, label: '₹2.5L–5L (5%)' },
    { min: 500000, max: 1000000, rate: 0.2, label: '₹5L–10L (20%)' },
    { min: 1000000, max: null, rate: 0.3, label: 'Above ₹10L (30%)' },
  ];
  const oldRaw = computeSlabTax(oldTaxable, oldSlabs);
  const oldRebate = oldTaxable <= 500000 ? Math.min(oldRaw.tax, 12500) : 0;
  const oldAfterRebate = Math.max(0, oldRaw.tax - oldRebate);
  const oldCess = oldAfterRebate * 0.04;
  const oldTotalTax = oldAfterRebate + oldCess;

  const betterRegime =
    newTotalTax < oldTotalTax ? 'new' : oldTotalTax < newTotalTax ? 'old' : 'same';
  const savings = Math.abs(newTotalTax - oldTotalTax);

  return {
    financialYear,
    gross,
    newRegime: {
      standardDeduction: newStdDed,
      taxableIncome: newTaxable,
      slabTax: newRaw.tax,
      rebate: newRebate,
      cess: newCess,
      totalTax: newTotalTax,
      effectiveRate: gross > 0 ? (newTotalTax / gross) * 100 : 0,
      monthlyTakeHome: (gross - newTotalTax) / 12,
      breakdown: newRaw.breakdown,
    },
    oldRegime: {
      standardDeduction: oldStdDed,
      otherDeductions: extraDed,
      taxableIncome: oldTaxable,
      slabTax: oldRaw.tax,
      rebate: oldRebate,
      cess: oldCess,
      totalTax: oldTotalTax,
      effectiveRate: gross > 0 ? (oldTotalTax / gross) * 100 : 0,
      monthlyTakeHome: (gross - oldTotalTax) / 12,
      breakdown: oldRaw.breakdown,
    },
    betterRegime,
    savings,
  };
}

export function calculateGST({ amount = 1000, rate = 18, mode = 'add' }) {
  const baseInput = Math.max(0, safeNum(amount));
  const r = Math.max(0, safeNum(rate)) / 100;
  if (mode === 'remove') {
    const netAmount = baseInput / (1 + r);
    const gstAmount = baseInput - netAmount;
    return {
      netAmount,
      gstAmount,
      cgst: gstAmount / 2,
      sgst: gstAmount / 2,
      grossAmount: baseInput,
    };
  }
  const gstAmount = baseInput * r;
  return {
    netAmount: baseInput,
    gstAmount,
    cgst: gstAmount / 2,
    sgst: gstAmount / 2,
    grossAmount: baseInput + gstAmount,
  };
}

/* ==========================================================================
   6. Banking Charges Estimator
   ========================================================================== */
export function calculateBankingCharges({
  accountType = 'urban', // urban | semiurban | rural | bsbd
  avgBalance = 4000,
  atmExtraTxns = 2,
  smsAlerts = true,
  debitAnnualFee = 200,
}) {
  const minReqMap = { urban: 10000, semiurban: 5000, rural: 2000, bsbd: 0 };
  const required = minReqMap[accountType] ?? 10000;
  const shortfall = Math.max(0, required - Math.max(0, safeNum(avgBalance)));
  const shortfallPct = required > 0 ? (shortfall / required) * 100 : 0;

  let monthlyMinPenalty = 0;
  if (required > 0 && shortfall > 0) {
    // Illustrative tiered bank penalty formula
    monthlyMinPenalty = Math.min(500, shortfall * 0.06);
  }
  const annualMinPenalty = monthlyMinPenalty * 12;
  const annualAtmFee = Math.max(0, safeNum(atmExtraTxns)) * 21 * 12; // illustrative ₹21 + GST per extra ATM txn
  const annualSms = smsAlerts && accountType !== 'bsbd' ? 120 : 0;
  const annualDebit = accountType === 'bsbd' ? 0 : Math.max(0, safeNum(debitAnnualFee));
  const totalAnnual = annualMinPenalty + annualAtmFee + annualSms + annualDebit;

  return {
    required,
    shortfall,
    shortfallPct,
    annualMinPenalty,
    annualAtmFee,
    annualSms,
    annualDebit,
    totalAnnual,
  };
}

/* ==========================================================================
   7. Currency Conversion Sensitivity Series
   ========================================================================== */
export function buildFxSensitivity(amount, rate) {
  const amt = Math.max(0, safeNum(amount));
  const r = Math.max(0.000001, safeNum(rate, 1));
  const shifts = [-10, -5, -2, 0, 2, 5, 10];
  return shifts.map((pct) => {
    const adjRate = r * (1 + pct / 100);
    return {
      shift: pct === 0 ? 'Current' : `${pct > 0 ? '+' : ''}${pct}%`,
      rate: Number(adjRate.toFixed(4)),
      converted: Number((amt * adjRate).toFixed(2)),
    };
  });
}
