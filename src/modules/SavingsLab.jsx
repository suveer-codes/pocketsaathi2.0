import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { PiggyBank, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import {
  calculateBudget,
  calculateFD,
  calculateRD,
  formatINR,
  formatCompactINR,
} from '../utils/financeMath.js';
import { SliderField, CalcToolbar, TermHelp, ChartTooltip } from '../components/SharedUI.jsx';

const DEFAULT_BUDGET = {
  income: 45000,
  housing: 12000,
  food: 7500,
  education: 3000,
  transport: 3000,
  shopping: 4500,
  other: 3000,
  emergencyMonths: 6,
};

export function SavingsLab() {
  const { updateSnapshot, saveScenario } = useApp();
  const [form, setForm] = useState(DEFAULT_BUDGET);
  const [showCompare, setShowCompare] = useState(false);
  const [trimShopping, setTrimShopping] = useState(1500);
  const [depositTab, setDepositTab] = useState('fd');
  const [fdPrincipal, setFdPrincipal] = useState(100000);
  const [fdRate, setFdRate] = useState(7.1);
  const [fdYears, setFdYears] = useState(3);
  const [rdMonthly, setRdMonthly] = useState(3000);
  const [rdRate, setRdRate] = useState(6.8);
  const [rdYears, setRdYears] = useState(3);

  const setField = (key) => (val) => setForm((prev) => ({ ...prev, [key]: val }));

  const result = useMemo(() => calculateBudget(form), [form]);
  const fdRes = useMemo(() => calculateFD({ principal: fdPrincipal, annualRate: fdRate, years: fdYears }), [fdPrincipal, fdRate, fdYears]);
  const rdRes = useMemo(() => calculateRD({ monthlyDeposit: rdMonthly, annualRate: rdRate, years: rdYears }), [rdMonthly, rdRate, rdYears]);

  const compareRes = useMemo(
    () =>
      calculateBudget({
        ...form,
        shopping: Math.max(0, form.shopping - trimShopping),
      }),
    [form, trimShopping]
  );

  useEffect(() => {
    updateSnapshot('budget', {
      income: result.income,
      totalExpenses: result.totalExpenses,
      monthlySavings: result.monthlySavings,
      savingsRate: result.savingsRate,
      emergencyTarget: result.emergencyTarget,
    });
  }, [result.income, result.totalExpenses, result.monthlySavings, result.savingsRate, result.emergencyTarget, updateSnapshot]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CalcToolbar
        badges={[
          { text: 'User Input', variant: 'navy' },
          { text: 'Live 50/30/20 & Emergency Fund', variant: 'green' },
        ]}
        onReset={() => setForm(DEFAULT_BUDGET)}
        showCompare={showCompare}
        onToggleCompare={() => setShowCompare((s) => !s)}
        onSave={() =>
          saveScenario(
            'Savings Lab',
            `Budget ${formatCompactINR(form.income)}/mo`,
            `Savings ${formatINR(result.monthlySavings)}/mo (${result.savingsRate.toFixed(1)}%) • Emergency Goal ${formatINR(result.emergencyTarget)}`
          )
        }
        aiPrompt="Explain my budget breakdown, my 50/30/20 balance, and how to build my emergency fund faster."
      />

      <div className="calc-layout">
        {/* Inputs */}
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <PiggyBank size={18} color="var(--green)" /> Monthly Income & Expenses
              </h2>
              <p className="card-subtitle">Every change instantly updates all 3 charts.</p>
            </div>
          </div>

          <SliderField label="Monthly Take-Home Income" value={form.income} min={5000} max={250000} step={1000} prefix="₹" onChange={setField('income')} formatMin="₹5k" formatMax="₹2.5L" />
          <SliderField label="Housing (Rent / EMI / Bills)" value={form.housing} min={0} max={100000} step={500} prefix="₹" onChange={setField('housing')} formatMin="₹0" formatMax="₹1L" />
          <SliderField label="Food & Groceries" value={form.food} min={0} max={40000} step={500} prefix="₹" onChange={setField('food')} formatMin="₹0" formatMax="₹40k" />
          <SliderField label="Education" value={form.education} min={0} max={35000} step={500} prefix="₹" onChange={setField('education')} formatMin="₹0" formatMax="₹35k" />
          <SliderField label="Transport & Fuel" value={form.transport} min={0} max={25000} step={500} prefix="₹" onChange={setField('transport')} formatMin="₹0" formatMax="₹25k" />
          <SliderField label="Shopping & Eating Out" value={form.shopping} min={0} max={40000} step={500} prefix="₹" onChange={setField('shopping')} formatMin="₹0" formatMax="₹40k" />
          <SliderField label="Other Expenses" value={form.other} min={0} max={30000} step={500} prefix="₹" onChange={setField('other')} formatMin="₹0" formatMax="₹30k" />
          <SliderField label="Emergency Fund Goal (Months)" value={form.emergencyMonths} min={3} max={12} step={1} suffix=" mo" termKey="emergencyFund" onChange={setField('emergencyMonths')} />
        </div>

        {/* Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-4" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <div className={`stat-card ${result.monthlySavings >= 0 ? 'accent-green' : 'accent-coral'}`}>
              <span className="stat-label">Monthly Savings / Balance</span>
              <span className="stat-value" style={{ color: result.monthlySavings < 0 ? 'var(--coral)' : undefined }}>
                {formatINR(result.monthlySavings)}
              </span>
              <span className="stat-hint">Annual: {formatINR(result.annualSavings)}</span>
            </div>
            <div className="stat-card accent-teal">
              <span className="stat-label">Savings Rate</span>
              <span className="stat-value">{result.savingsRate.toFixed(1)}%</span>
              <span className="stat-hint">Expenses: {formatINR(result.totalExpenses)}</span>
            </div>
            <div className="stat-card accent-navy">
              <span className="stat-label">Emergency Fund Target</span>
              <span className="stat-value">{formatINR(result.emergencyTarget)}</span>
              <span className="stat-hint">{form.emergencyMonths} months of expenses</span>
            </div>
            <div className="stat-card accent-amber">
              <span className="stat-label">Time to Build Safety Net</span>
              <span className="stat-value">
                {Number.isFinite(result.monthsToEmergency) ? `${result.monthsToEmergency} mo` : 'Not yet'}
              </span>
              <span className="stat-hint">At your current monthly savings</span>
            </div>
          </div>

          {result.monthlySavings < 0 && (
            <div className="safety-box">
              <ShieldAlert size={18} color="var(--coral)" style={{ flexShrink: 0 }} />
              <div>
                <strong>Spending exceeds income by {formatINR(Math.abs(result.monthlySavings))}!</strong>{' '}
                Reduce Shopping/Other expenses or test cutting a recurring bill in the comparison below.
              </div>
            </div>
          )}

          <div className="explain-box">
            <div className="explain-title">
              Plain-English Checkup <TermHelp termKey="budget503020" label="50/30/20 Rule" />
            </div>
            <p>
              You earn <strong>{formatINR(result.income)}</strong> and spend{' '}
              <strong>{formatINR(result.totalExpenses)}</strong> each month. That leaves{' '}
              <strong>{formatINR(result.monthlySavings)}</strong> ({result.savingsRate.toFixed(1)}%).
              {result.savingsRate >= 20
                ? ' Great job — you are hitting or beating the 20% savings benchmark!'
                : ' Aim to gradually nudge your savings rate closer to 20% by trimming wants first.'}
            </p>
          </div>

          {/* Charts */}
          <div className="grid-2">
            <div className="card">
              <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>Expense Breakdown</h3>
              <div className="chart-box-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={result.breakdownData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={2}>
                      {result.breakdownData.map((d) => (
                        <Cell key={d.name} fill={d.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>Actual vs Ideal 50/30/20</h3>
              <div className="chart-box-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.ruleComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="bucket" fontSize={11} stroke="var(--text-muted)" />
                    <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={56} />
                    <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                    <Legend />
                    <Bar dataKey="Ideal" fill="#0B2545" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Actual" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 6 }}>5-Year Savings Growth Projection</h3>
            <p className="card-subtitle" style={{ marginBottom: 10 }}>
              Plain savings vs. hypothetical 6.5% interest-bearing deposits
            </p>
            <div className="chart-box-sm">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.growthSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="year" fontSize={12} stroke="var(--text-muted)" />
                  <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={62} />
                  <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                  <Legend />
                  <Area type="monotone" dataKey="withInterest" name="With 6.5% Est. Interest" stroke="#16A34A" fill="#22C55E" fillOpacity={0.22} strokeWidth={2.5} />
                  <Area type="monotone" dataKey="savedOnly" name="Cash Saved Only" stroke="#0B2545" fill="#0B2545" fillOpacity={0.1} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Compare Budget Plan */}
      {showCompare && (
        <div className="card">
          <h2 className="card-title" style={{ marginBottom: 6 }}>Budget Plan Comparison: What if I trim Shopping?</h2>
          <p className="card-subtitle" style={{ marginBottom: 14 }}>
            Drag to test shifting small monthly wants directly into savings.
          </p>
          <SliderField label="Trim Shopping / Eating Out by" value={trimShopping} min={0} max={Math.max(1000, form.shopping)} step={250} prefix="₹" onChange={setTrimShopping} />
          <div className="grid-3">
            <div className="stat-card accent-navy">
              <span className="stat-label">Current Monthly Savings</span>
              <span className="stat-value">{formatINR(result.monthlySavings)}</span>
            </div>
            <div className="stat-card accent-green">
              <span className="stat-label">Optimized Monthly Savings</span>
              <span className="stat-value">{formatINR(compareRes.monthlySavings)}</span>
            </div>
            <div className="stat-card accent-teal">
              <span className="stat-label">Extra Saved Per Year</span>
              <span className="stat-value">{formatINR((compareRes.monthlySavings - result.monthlySavings) * 12)}</span>
            </div>
          </div>
        </div>
      )}

      {/* FD & RD Calculators */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Safe Bank Deposits: FD & RD Calculators</h2>
            <p className="card-subtitle">Quarterly compounding formula (standard Indian bank convention).</p>
          </div>
          <div className="tabs">
            <button type="button" className={`tab-btn ${depositTab === 'fd' ? 'active' : ''}`} onClick={() => setDepositTab('fd')}>
              Fixed Deposit (FD)
            </button>
            <button type="button" className={`tab-btn ${depositTab === 'rd' ? 'active' : ''}`} onClick={() => setDepositTab('rd')}>
              Recurring Deposit (RD)
            </button>
          </div>
        </div>

        {depositTab === 'fd' ? (
          <div className="grid-2">
            <div>
              <SliderField label="One-Time Deposit" value={fdPrincipal} min={5000} max={2000000} step={5000} prefix="₹" onChange={setFdPrincipal} formatMin="₹5k" formatMax="₹20L" />
              <SliderField label="FD Interest Rate" value={fdRate} min={3} max={10} step={0.1} suffix="%" onChange={setFdRate} />
              <SliderField label="Duration (Years)" value={fdYears} min={1} max={10} step={0.5} suffix=" yrs" onChange={setFdYears} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
              <div className="stat-card accent-teal">
                <span className="stat-label">FD Maturity Amount</span>
                <span className="stat-value">{formatINR(fdRes.maturity)}</span>
                <span className="stat-hint">Deposited {formatINR(fdRes.invested)} + Interest {formatINR(fdRes.interest)}</span>
              </div>
              <div className="notice-box">
                <span>FDs are low-risk deposits ideal for goals 1–5 years away. Actual interest rates vary by bank and senior-citizen status.</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid-2">
            <div>
              <SliderField label="Monthly RD Deposit" value={rdMonthly} min={500} max={50000} step={500} prefix="₹" onChange={setRdMonthly} formatMin="₹500" formatMax="₹50k" />
              <SliderField label="RD Interest Rate" value={rdRate} min={3} max={10} step={0.1} suffix="%" onChange={setRdRate} />
              <SliderField label="Duration (Years)" value={rdYears} min={1} max={10} step={1} suffix=" yrs" onChange={setRdYears} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
              <div className="stat-card accent-green">
                <span className="stat-label">RD Maturity Amount</span>
                <span className="stat-value">{formatINR(rdRes.maturity)}</span>
                <span className="stat-hint">Total Deposited {formatINR(rdRes.invested)} + Interest {formatINR(rdRes.interest)}</span>
              </div>
              <div className="notice-box">
                <span>RDs help build a disciplined monthly saving habit with predictable interest before exploring market investments.</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
