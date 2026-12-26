import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { Receipt, FileText, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { calculateIncomeTax, calculateGST, formatINR, formatCompactINR } from '../utils/financeMath.js';
import { SliderField, CalcToolbar, TermHelp, ChartTooltip } from '../components/SharedUI.jsx';
import { GOVT_BILL_GUIDES } from '../data/learningContent.js';

export function TaxHub() {
  const { updateSnapshot, saveScenario } = useApp();
  const [financialYear, setFinancialYear] = useState('2025-26');
  const [annualIncome, setAnnualIncome] = useState(1200000);
  const [deductions80C, setDeductions80C] = useState(150000);
  const [deductions80D, setDeductions80D] = useState(25000);
  const [otherDeductions, setOtherDeductions] = useState(50000);
  const [isSalaried, setIsSalaried] = useState(true);

  const [gstAmount, setGstAmount] = useState(1000);
  const [gstRate, setGstRate] = useState(18);
  const [gstMode, setGstMode] = useState('add');

  const taxRes = useMemo(
    () =>
      calculateIncomeTax({
        annualIncome,
        deductions80C,
        deductions80D,
        otherDeductions,
        financialYear,
        isSalaried,
      }),
    [annualIncome, deductions80C, deductions80D, otherDeductions, financialYear, isSalaried]
  );

  const gstRes = useMemo(
    () => calculateGST({ amount: gstAmount, rate: gstRate, mode: gstMode }),
    [gstAmount, gstRate, gstMode]
  );

  useEffect(() => {
    updateSnapshot('tax', {
      financialYear,
      gross: annualIncome,
      newTax: Math.round(taxRes.newRegime.totalTax),
      oldTax: Math.round(taxRes.oldRegime.totalTax),
    });
  }, [financialYear, annualIncome, taxRes.newRegime.totalTax, taxRes.oldRegime.totalTax, updateSnapshot]);

  const compareChart = [
    {
      metric: 'Taxable Income',
      NewRegime: Math.round(taxRes.newRegime.taxableIncome),
      OldRegime: Math.round(taxRes.oldRegime.taxableIncome),
    },
    {
      metric: 'Estimated Tax',
      NewRegime: Math.round(taxRes.newRegime.totalTax),
      OldRegime: Math.round(taxRes.oldRegime.totalTax),
    },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CalcToolbar
        badges={[
          { text: `FY ${financialYear} Slabs`, variant: 'teal' },
          { text: 'Educational Estimate', variant: 'amber' },
        ]}
        onReset={() => {
          setFinancialYear('2025-26');
          setAnnualIncome(1200000);
          setDeductions80C(150000);
          setDeductions80D(25000);
          setOtherDeductions(50000);
          setIsSalaried(true);
        }}
        onSave={() =>
          saveScenario(
            'Tax Hub',
            `Income ${formatCompactINR(annualIncome)} (${financialYear})`,
            `New: ${formatINR(taxRes.newRegime.totalTax)} vs Old: ${formatINR(taxRes.oldRegime.totalTax)}`
          )
        }
        aiPrompt="Explain Old vs New tax regime for my income and what deductions mean."
      />

      <div className="tabs">
        <button
          type="button"
          className={`tab-btn ${financialYear === '2025-26' ? 'active' : ''}`}
          onClick={() => setFinancialYear('2025-26')}
        >
          FY 2025–26 (AY 2026–27)
        </button>
        <button
          type="button"
          className={`tab-btn ${financialYear === '2024-25' ? 'active' : ''}`}
          onClick={() => setFinancialYear('2024-25')}
        >
          FY 2024–25 (AY 2025–26)
        </button>
        <button
          type="button"
          className={`tab-btn ${isSalaried ? 'active' : ''}`}
          onClick={() => setIsSalaried((s) => !s)}
        >
          {isSalaried ? 'Salaried (Std Ded. Applied)' : 'Self-Employed / No Std Ded.'}
        </button>
      </div>

      <div className="calc-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Receipt size={18} color="var(--teal)" /> Income & Deductions <TermHelp termKey="taxRegime" label="?" />
              </h2>
              <p className="card-subtitle">General taxpayer below age 60 (includes 4% cess & 87A rebate).</p>
            </div>
          </div>
          <SliderField label="Annual Gross Income" value={annualIncome} min={200000} max={5000000} step={25000} prefix="₹" onChange={setAnnualIncome} formatMin="₹2L" formatMax="₹50L" />
          <SliderField label="Section 80C (PPF/ELSS/EPF/LIC)" value={deductions80C} min={0} max={150000} step={5000} prefix="₹" onChange={setDeductions80C} formatMin="₹0" formatMax="₹1.5L" />
          <SliderField label="Section 80D (Health Insurance)" value={deductions80D} min={0} max={100000} step={2500} prefix="₹" onChange={setDeductions80D} formatMin="₹0" formatMax="₹1L" />
          <SliderField label="Other Old-Regime Ded. (HRA/NPS/Loan)" value={otherDeductions} min={0} max={400000} step={5000} prefix="₹" onChange={setOtherDeductions} formatMin="₹0" formatMax="₹4L" />

          <div className="explain-box" style={{ marginTop: 10 }}>
            <div className="explain-title">Recommended Educational View</div>
            {taxRes.betterRegime === 'same' ? (
              <p>Both regimes result in nearly identical tax ({formatINR(taxRes.newRegime.totalTax)}).</p>
            ) : (
              <p>
                Based on your inputs for <strong>FY {financialYear}</strong>, the{' '}
                <strong>{taxRes.betterRegime === 'new' ? 'New Tax Regime' : 'Old Tax Regime'}</strong>{' '}
                saves an estimated <strong>{formatINR(taxRes.savings)}</strong> per year!
              </p>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-2">
            <div className={`stat-card ${taxRes.betterRegime === 'new' ? 'accent-green' : 'accent-teal'}`}>
              <span className="stat-label">
                <span>New Tax Regime</span>
                {taxRes.betterRegime === 'new' && <span className="badge badge-green">Lower Tax</span>}
              </span>
              <span className="stat-value">{formatINR(taxRes.newRegime.totalTax)}</span>
              <span className="stat-hint">
                Taxable: {formatINR(taxRes.newRegime.taxableIncome)} • Est. Monthly In-Hand:{' '}
                {formatINR(taxRes.newRegime.monthlyTakeHome)}
              </span>
            </div>
            <div className={`stat-card ${taxRes.betterRegime === 'old' ? 'accent-green' : 'accent-navy'}`}>
              <span className="stat-label">
                <span>Old Tax Regime</span>
                {taxRes.betterRegime === 'old' && <span className="badge badge-green">Lower Tax</span>}
              </span>
              <span className="stat-value">{formatINR(taxRes.oldRegime.totalTax)}</span>
              <span className="stat-hint">
                Taxable: {formatINR(taxRes.oldRegime.taxableIncome)} • Est. Monthly In-Hand:{' '}
                {formatINR(taxRes.oldRegime.monthlyTakeHome)}
              </span>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>
              Old vs New Regime Comparison
            </h3>
            <div className="chart-box-sm">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={compareChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="metric" fontSize={12} stroke="var(--text-muted)" />
                  <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={64} />
                  <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                  <Legend />
                  <Bar dataKey="NewRegime" name="New Regime" fill="#0D9488" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="OldRegime" name="Old Regime" fill="#0B2545" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="notice-box">
            <span>
              Assumes resident individual below 60 years, excludes surcharge (above ₹50L income) and special-rate capital gains. Always confirm final filing at <strong>incometax.gov.in</strong>.
            </span>
          </div>
        </div>
      </div>

      {/* GST Calculator */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">GST Calculator & CGST/SGST Splitter</h2>
            <p className="card-subtitle">See how much tax is inside everyday bills.</p>
          </div>
          <div className="tabs">
            <button type="button" className={`tab-btn ${gstMode === 'add' ? 'active' : ''}`} onClick={() => setGstMode('add')}>
              Add GST
            </button>
            <button type="button" className={`tab-btn ${gstMode === 'remove' ? 'active' : ''}`} onClick={() => setGstMode('remove')}>
              Remove GST
            </button>
          </div>
        </div>
        <div className="grid-2">
          <div>
            <SliderField label="Item / Service Amount" value={gstAmount} min={100} max={100000} step={100} prefix="₹" onChange={setGstAmount} formatMin="₹100" formatMax="₹1L" />
            <div className="tabs" style={{ marginTop: 8 }}>
              {[5, 12, 18, 28].map((r) => (
                <button key={r} type="button" className={`tab-btn ${gstRate === r ? 'active' : ''}`} onClick={() => setGstRate(r)}>
                  {r}% GST
                </button>
              ))}
            </div>
          </div>
          <div className="grid-2" style={{ gap: 10 }}>
            <div className="stat-card accent-navy">
              <span className="stat-label">Base Price</span>
              <span className="stat-value">{formatINR(gstRes.netAmount, 2)}</span>
            </div>
            <div className="stat-card accent-amber">
              <span className="stat-label">Total GST ({gstRate}%)</span>
              <span className="stat-value">{formatINR(gstRes.gstAmount, 2)}</span>
              <span className="stat-hint">CGST {formatINR(gstRes.cgst, 2)} + SGST {formatINR(gstRes.sgst, 2)}</span>
            </div>
            <div className="stat-card accent-teal" style={{ gridColumn: '1 / -1' }}>
              <span className="stat-label">Final Bill Amount</span>
              <span className="stat-value">{formatINR(gstRes.grossAmount, 2)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Government Utility & Bill Payment Guides */}
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <FileText size={18} color="var(--teal)" /> Step-by-Step Utility & Govt Bill Payment Guides
            </h2>
            <p className="card-subtitle">Simple checklists for first-time online bill payers.</p>
          </div>
        </div>
        <div className="grid-3">
          {GOVT_BILL_GUIDES.map((g) => (
            <div key={g.title} className="card" style={{ padding: 15, background: 'var(--surface-muted)' }}>
              <h3 style={{ fontSize: '0.96rem', fontWeight: 800, marginBottom: 8 }}>{g.title}</h3>
              <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.81rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: 5 }}>
                {g.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <div style={{ marginTop: 10, fontSize: '0.76rem', display: 'flex', gap: 6, alignItems: 'flex-start', color: 'var(--green)' }}>
                <CheckCircle2 size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{g.tip}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
