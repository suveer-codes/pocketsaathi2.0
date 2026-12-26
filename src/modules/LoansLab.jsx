import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Landmark, ChevronDown, ChevronUp, Gauge } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { calculateLoan, formatINR, formatCompactINR } from '../utils/financeMath.js';
import { SliderField, CalcToolbar, TermHelp, ChartTooltip } from '../components/SharedUI.jsx';

const LOAN_PRESETS = {
  personal: { label: 'Personal Loan', principal: 500000, rate: 10.5, years: 5, extra: 0 },
  education: { label: 'Education Loan', principal: 800000, rate: 8.5, years: 7, extra: 0 },
  home: { label: 'Home Loan', principal: 3500000, rate: 8.6, years: 20, extra: 0 },
  vehicle: { label: 'Vehicle Loan', principal: 750000, rate: 9.2, years: 5, extra: 0 },
};

export function LoansLab() {
  const { updateSnapshot, saveScenario } = useApp();
  const [loanType, setLoanType] = useState('personal');
  const [principal, setPrincipal] = useState(500000);
  const [rate, setRate] = useState(10.5);
  const [years, setYears] = useState(5);
  const [extraMonthly, setExtraMonthly] = useState(0);
  const [showCompare, setShowCompare] = useState(false);
  const [altRate, setAltRate] = useState(9.0);
  const [altYears, setAltYears] = useState(4);
  const [scheduleMode, setScheduleMode] = useState('yearly');
  const [showSchedule, setShowSchedule] = useState(false);
  const [cibil, setCibil] = useState(740);

  const result = useMemo(
    () => calculateLoan({ principal, annualRate: rate, years, extraMonthly }),
    [principal, rate, years, extraMonthly]
  );

  const compareResult = useMemo(
    () => calculateLoan({ principal, annualRate: altRate, years: altYears, extraMonthly: 0 }),
    [principal, altRate, altYears]
  );

  // Sync with Home Dashboard & PocketSaathi AI
  useEffect(() => {
    updateSnapshot('loan', {
      principal,
      rate,
      years,
      emi: Math.round(result.baseEMI),
      totalInterest: Math.round(result.totalInterest),
      totalPayment: Math.round(result.totalPayment),
      interestRatio: result.interestRatio,
    });
  }, [principal, rate, years, result.baseEMI, result.totalInterest, result.totalPayment, result.interestRatio, updateSnapshot]);

  const applyPreset = (key) => {
    const p = LOAN_PRESETS[key];
    setLoanType(key);
    setPrincipal(p.principal);
    setRate(p.rate);
    setYears(p.years);
    setExtraMonthly(0);
  };

  const handleReset = () => applyPreset('personal');

  const pieData = [
    { name: 'Principal', value: Math.round(result.principal), color: '#0B2545' },
    { name: 'Total Interest', value: Math.round(result.totalInterest), color: '#0D9488' },
  ];

  const cibilInfo =
    cibil >= 750
      ? { label: 'Excellent', color: 'var(--green)', note: 'High chance of quick approval & lowest available rates.' }
      : cibil >= 700
        ? { label: 'Good', color: 'var(--teal)', note: 'Generally eligible for standard bank loans.' }
        : cibil >= 650
          ? { label: 'Fair', color: 'var(--amber)', note: 'May get higher interest rates — pay every bill on time.' }
          : { label: 'Needs Work', color: 'var(--coral)', note: 'Banks may hesitate or charge steep rates. Clear overdue bills first.' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CalcToolbar
        badges={[
          { text: 'User Input', variant: 'navy' },
          { text: 'Reducing-Balance EMI Formula', variant: 'teal' },
        ]}
        onReset={handleReset}
        showCompare={showCompare}
        onToggleCompare={() => setShowCompare((s) => !s)}
        onSave={() =>
          saveScenario(
            'Loans Lab',
            `${LOAN_PRESETS[loanType].label} ${formatCompactINR(principal)}`,
            `EMI ${formatINR(result.baseEMI)}/mo • Interest ${formatINR(result.totalInterest)} • ${rate}% for ${years} yrs`
          )
        }
        aiPrompt="Explain my loan EMI, interest ratio, and how extra prepayment helps me."
      />

      {/* Loan Type Presets */}
      <div className="tabs">
        {Object.entries(LOAN_PRESETS).map(([key, p]) => (
          <button
            key={key}
            type="button"
            className={`tab-btn ${loanType === key ? 'active' : ''}`}
            onClick={() => applyPreset(key)}
          >
            <Landmark size={14} /> {p.label}
          </button>
        ))}
      </div>

      {/* Main Calculator Grid */}
      <div className="calc-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Loan Controls</h2>
              <p className="card-subtitle">Move sliders to update EMI & graphs instantly.</p>
            </div>
          </div>

          <SliderField
            label="Loan Amount"
            value={principal}
            min={50000}
            max={10000000}
            step={25000}
            prefix="₹"
            onChange={setPrincipal}
            formatMin="₹50k"
            formatMax="₹1 Cr"
          />
          <SliderField
            label="Annual Interest Rate"
            value={rate}
            min={0}
            max={24}
            step={0.1}
            suffix="%"
            onChange={setRate}
          />
          <SliderField
            label="Loan Duration (Years)"
            value={years}
            min={1}
            max={30}
            step={1}
            suffix=" yrs"
            termKey="emi"
            onChange={setYears}
          />
          <SliderField
            label="Optional Extra Prepayment / Month"
            value={extraMonthly}
            min={0}
            max={50000}
            step={500}
            prefix="₹"
            onChange={setExtraMonthly}
            formatMin="₹0"
            formatMax="₹50k"
          />

          <div className="explain-box" style={{ marginTop: 12 }}>
            <div className="explain-title">Simple Explanation</div>
            <p>
              Based on your loan of <strong>{formatINR(principal)}</strong> at{' '}
              <strong>{rate}%</strong> for <strong>{years} years</strong>, your base monthly{' '}
              <TermHelp termKey="emi" label="EMI" /> is <strong>{formatINR(result.baseEMI)}</strong>.
              Your total interest is <strong>{formatINR(result.totalInterest)}</strong>.
            </p>
            {extraMonthly > 0 && result.monthsSaved > 0 && (
              <p style={{ marginTop: 8, color: 'var(--green)', fontWeight: 700 }}>
                Paying ₹{extraMonthly.toLocaleString('en-IN')} extra/month finishes the loan{' '}
                {result.monthsSaved} months early and saves {formatINR(result.interestSaved)} in interest!
              </p>
            )}
          </div>
        </div>

        {/* Outputs & Charts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-3">
            <div className="stat-card accent-teal">
              <span className="stat-label">Monthly EMI</span>
              <span className="stat-value">{formatINR(result.baseEMI)}</span>
              <span className="stat-hint">{result.actualMonths} monthly payments</span>
            </div>
            <div className="stat-card accent-amber">
              <span className="stat-label">Total Interest Paid</span>
              <span className="stat-value">{formatINR(result.totalInterest)}</span>
              <span className="stat-hint">{result.interestRatio.toFixed(1)}% of total repayment</span>
            </div>
            <div className="stat-card accent-navy">
              <span className="stat-label">Total Repayment</span>
              <span className="stat-value">{formatINR(result.totalPayment)}</span>
              <span className="stat-hint">Principal + Interest</span>
            </div>
          </div>

          {/* Visual Rupee Split Bar */}
          <div className="card">
            <div className="card-header" style={{ marginBottom: 10 }}>
              <div>
                <h3 className="card-title" style={{ fontSize: '0.96rem' }}>Where Every ₹100 of Repayment Goes</h3>
              </div>
              <span className="badge badge-navy">
                {result.principalRatio.toFixed(0)}% Loan • {result.interestRatio.toFixed(0)}% Interest
              </span>
            </div>
            <div className="split-bar">
              <div className="split-seg" style={{ width: `${result.principalRatio}%`, background: '#0B2545' }} />
              <div className="split-seg" style={{ width: `${result.interestRatio}%`, background: '#0D9488' }} />
            </div>
            <div className="split-legend">
              <span><span className="legend-dot" style={{ background: '#0B2545' }} />Principal: {formatINR(principal)}</span>
              <span><span className="legend-dot" style={{ background: '#0D9488' }} />Interest: {formatINR(result.totalInterest)}</span>
            </div>
          </div>

          {/* Charts */}
          <div className="grid-2">
            <div className="card">
              <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>Principal vs Interest</h3>
              <div className="chart-box-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={3}
                    >
                      {pieData.map((d) => (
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
              <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>Remaining Balance Curve</h3>
              <div className="chart-box-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.yearlySchedule}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="year" fontSize={11} stroke="var(--text-muted)" />
                    <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={60} />
                    <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                    <Area
                      type="monotone"
                      dataKey="baselineBalance"
                      name="Standard Balance"
                      stroke="#64748B"
                      fill="#64748B"
                      fillOpacity={0.12}
                      strokeDasharray="4 4"
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      name="Your Balance"
                      stroke="#0D9488"
                      strokeWidth={2.4}
                      fill="#0D9488"
                      fillOpacity={0.22}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>Year-Wise Principal vs Interest Paid</h3>
            <div className="chart-box-sm">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.yearlySchedule}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="year" fontSize={11} stroke="var(--text-muted)" />
                  <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={60} />
                  <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                  <Legend />
                  <Bar dataKey="principal" name="Principal" stackId="a" fill="#0B2545" radius={[0, 0, 4, 4]} />
                  <Bar dataKey="interest" name="Interest" stackId="a" fill="#22C55E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Scenario Comparison */}
      {showCompare && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Scenario A vs Scenario B Loan Comparison</h2>
              <p className="card-subtitle">See how a small rate cut or shorter duration saves big money.</p>
            </div>
          </div>
          <div className="grid-2" style={{ marginBottom: 16 }}>
            <SliderField label="Option B Interest Rate" value={altRate} min={0} max={24} step={0.1} suffix="%" onChange={setAltRate} />
            <SliderField label="Option B Duration" value={altYears} min={1} max={30} step={1} suffix=" yrs" onChange={setAltYears} />
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Metric</th>
                  <th>Option A ({rate}% • {years} yrs)</th>
                  <th>Option B ({altRate}% • {altYears} yrs)</th>
                  <th>Difference</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Monthly EMI</td>
                  <td>{formatINR(result.baseEMI)}</td>
                  <td>{formatINR(compareResult.baseEMI)}</td>
                  <td>{formatINR(compareResult.baseEMI - result.baseEMI)}</td>
                </tr>
                <tr>
                  <td>Total Interest</td>
                  <td>{formatINR(result.totalInterest)}</td>
                  <td>{formatINR(compareResult.totalInterest)}</td>
                  <td style={{ fontWeight: 800, color: compareResult.totalInterest < result.totalInterest ? 'var(--green)' : 'var(--coral)' }}>
                    {compareResult.totalInterest < result.totalInterest
                      ? `B saves ${formatINR(result.totalInterest - compareResult.totalInterest)}`
                      : `A saves ${formatINR(compareResult.totalInterest - result.totalInterest)}`}
                  </td>
                </tr>
                <tr>
                  <td>Total Repayment</td>
                  <td>{formatINR(result.totalPayment)}</td>
                  <td>{formatINR(compareResult.totalPayment)}</td>
                  <td>{formatINR(compareResult.totalPayment - result.totalPayment)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Interactive Credit Score Education */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Gauge size={18} color="var(--teal)" /> Credit Score (CIBIL) Explorer <TermHelp termKey="cibil" label="?" />
            </h2>
            <p className="card-subtitle">Drag to see how banks view scores from 300 to 900.</p>
          </div>
          <span className="badge badge-teal">{cibil} — {cibilInfo.label}</span>
        </div>
        <SliderField label="Simulated Credit Score" value={cibil} min={300} max={900} step={10} onChange={setCibil} />
        <div className="progress-track" style={{ marginBottom: 8 }}>
          <div
            className="progress-fill"
            style={{ width: `${((cibil - 300) / 600) * 100}%`, background: cibilInfo.color }}
          />
        </div>
        <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{cibilInfo.note}</p>
      </div>

      {/* Expandable Amortization Schedule */}
      <div className="card">
        <div className="card-header" style={{ marginBottom: showSchedule ? 14 : 0 }}>
          <div>
            <h2 className="card-title">Repayment Schedule (Amortization)</h2>
            <p className="card-subtitle">Inspect year-by-year or month-by-month breakdown.</p>
          </div>
          <div className="toolbar-group">
            {showSchedule && (
              <>
                <button
                  type="button"
                  className={`tab-btn ${scheduleMode === 'yearly' ? 'active' : ''}`}
                  onClick={() => setScheduleMode('yearly')}
                >
                  Yearly
                </button>
                <button
                  type="button"
                  className={`tab-btn ${scheduleMode === 'monthly' ? 'active' : ''}`}
                  onClick={() => setScheduleMode('monthly')}
                >
                  Monthly (first 36)
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setShowSchedule((s) => !s)}
            >
              {showSchedule ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              {showSchedule ? 'Hide Table' : 'Show Schedule'}
            </button>
          </div>
        </div>

        {showSchedule && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>{scheduleMode === 'yearly' ? 'Year' : 'Month'}</th>
                  <th>Principal Paid</th>
                  <th>Interest Paid</th>
                  <th>Ending Balance</th>
                </tr>
              </thead>
              <tbody>
                {(scheduleMode === 'yearly'
                  ? result.yearlySchedule
                  : result.monthlySchedule.slice(0, 36)
                ).map((row, idx) => (
                  <tr key={idx}>
                    <td>{scheduleMode === 'yearly' ? row.year : `Month ${row.month}`}</td>
                    <td>{formatINR(row.principal)}</td>
                    <td>{formatINR(row.interest)}</td>
                    <td>{formatINR(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
