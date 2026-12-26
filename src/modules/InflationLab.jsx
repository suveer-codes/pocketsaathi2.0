import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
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
import { Flame, TrendingDown, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { calculateInflation, formatINR, formatCompactINR } from '../utils/financeMath.js';
import { SliderField, CalcToolbar, TermHelp, ChartTooltip } from '../components/SharedUI.jsx';

const CATEGORIES = [
  { id: 'groceries', label: 'Monthly Groceries', price: 8000, defaultRate: 6 },
  { id: 'college', label: 'College Tuition Fee', price: 150000, defaultRate: 8.5 },
  { id: 'health', label: 'Medical Checkup / Care', price: 25000, defaultRate: 9 },
  { id: 'rent', label: 'Monthly House Rent', price: 15000, defaultRate: 6.5 },
  { id: 'wedding', label: 'Family Goal / Event', price: 500000, defaultRate: 7 },
];

const SCENARIOS = [
  { label: 'Low (4%)', rate: 4 },
  { label: 'Moderate (6%)', rate: 6 },
  { label: 'High (8.5%)', rate: 8.5 },
  { label: 'Extreme (11%)', rate: 11 },
];

export function InflationLab() {
  const { updateSnapshot, saveScenario } = useApp();
  const [category, setCategory] = useState('groceries');
  const [currentPrice, setCurrentPrice] = useState(10000);
  const [inflationRate, setInflationRate] = useState(6);
  const [years, setYears] = useState(10);
  const [savingsRate, setSavingsRate] = useState(3.5);

  const result = useMemo(
    () =>
      calculateInflation({
        currentPrice,
        inflationRate,
        years,
        savingsInterestRate: savingsRate,
      }),
    [currentPrice, inflationRate, years, savingsRate]
  );

  useEffect(() => {
    updateSnapshot('inflation', {
      currentPrice,
      inflationRate,
      years,
      futurePrice: result.futurePrice,
      purchasingPower: result.purchasingPower,
    });
  }, [currentPrice, inflationRate, years, result.futurePrice, result.purchasingPower, updateSnapshot]);

  const comparePriceBar = [
    { label: 'Today', Price: Math.round(currentPrice) },
    { label: `In ${years} Years`, Price: result.futurePrice },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CalcToolbar
        badges={[
          { text: 'User Input', variant: 'navy' },
          { text: 'Hypothetical Scenarios (Not Live Govt Data)', variant: 'amber' },
        ]}
        onReset={() => {
          setCurrentPrice(10000);
          setInflationRate(6);
          setYears(10);
          setSavingsRate(3.5);
        }}
        onSave={() =>
          saveScenario(
            'Inflation Lab',
            `${formatCompactINR(currentPrice)} @ ${inflationRate}% (${years} yrs)`,
            `Future cost ${formatINR(result.futurePrice)} • Purchasing power drops to ${formatINR(result.purchasingPower)}`
          )
        }
        aiPrompt="Explain how inflation reduces my purchasing power and what simple steps protect my savings."
      />

      {/* Category & Scenario Pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
        <div className="tabs">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`tab-btn ${category === c.id ? 'active' : ''}`}
              onClick={() => {
                setCategory(c.id);
                setCurrentPrice(c.price);
                setInflationRate(c.defaultRate);
              }}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div className="tabs">
          {SCENARIOS.map((s) => (
            <button
              key={s.label}
              type="button"
              className={`tab-btn ${inflationRate === s.rate ? 'active' : ''}`}
              onClick={() => setInflationRate(s.rate)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="calc-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Flame size={18} color="var(--amber)" /> Inflation Controls <TermHelp termKey="inflation" label="?" />
              </h2>
              <p className="card-subtitle">Test low, moderate, or high hypothetical price growth.</p>
            </div>
          </div>

          <SliderField label="Current Cost Today" value={currentPrice} min={500} max={1000000} step={500} prefix="₹" onChange={setCurrentPrice} formatMin="₹500" formatMax="₹10L" />
          <SliderField label="Assumed Annual Inflation" value={inflationRate} min={1} max={15} step={0.5} suffix="%" onChange={setInflationRate} />
          <SliderField label="Time Horizon (Years)" value={years} min={1} max={30} step={1} suffix=" yrs" onChange={setYears} />
          <SliderField label="Savings Account Interest" value={savingsRate} min={0} max={12} step={0.5} suffix="%" onChange={setSavingsRate} />

          <div className="explain-box" style={{ marginTop: 12 }}>
            <div className="explain-title">What Happens to Your Money?</div>
            <p>
              At <strong>{inflationRate}%</strong> hypothetical yearly inflation, something costing{' '}
              <strong>{formatINR(currentPrice)}</strong> today could cost{' '}
              <strong>{formatINR(result.futurePrice)}</strong> in {years} years. Meanwhile,{' '}
              <strong>{formatINR(currentPrice)}</strong> kept idle would only buy what{' '}
              <strong>{formatINR(result.purchasingPower)}</strong> buys today — a{' '}
              <strong>{result.powerLossPct.toFixed(1)}%</strong> drop in buying power!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-3">
            <div className="stat-card accent-amber">
              <span className="stat-label">Future Estimated Cost</span>
              <span className="stat-value">{formatINR(result.futurePrice)}</span>
              <span className="stat-hint">+{formatINR(result.extraNeeded)} extra needed</span>
            </div>
            <div className="stat-card accent-coral">
              <span className="stat-label">Buying Power Left</span>
              <span className="stat-value">{formatINR(result.purchasingPower)}</span>
              <span className="stat-hint">Down {result.powerLossPct.toFixed(1)}%</span>
            </div>
            <div className="stat-card accent-teal">
              <span className="stat-label">Real Savings Value</span>
              <span className="stat-value">{formatINR(result.bankRealValue)}</span>
              <span className="stat-hint">At {savingsRate}% interest after inflation</span>
            </div>
          </div>

          <div className="grid-2">
            <div className="card">
              <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>Future Cost Trend</h3>
              <div className="chart-box-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.yearlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="year" fontSize={11} stroke="var(--text-muted)" />
                    <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={62} />
                    <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                    <Legend />
                    <Line type="monotone" dataKey="futurePrice" name="Item Future Price" stroke="#D97706" strokeWidth={2.6} dot={false} />
                    <Line type="monotone" dataKey="bankNominal" name="Savings Balance (Nominal)" stroke="#0D9488" strokeWidth={2.2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>
                <TrendingDown size={15} color="var(--coral)" /> Purchasing Power Decay
              </h3>
              <div className="chart-box-sm">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.yearlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="year" fontSize={11} stroke="var(--text-muted)" />
                    <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={62} />
                    <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                    <Area type="monotone" dataKey="purchasingPower" name="Real Buying Power" stroke="#DC2626" fill="#DC2626" fillOpacity={0.18} strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>Today vs Future Price Comparison</h3>
            <div className="chart-box-sm" style={{ height: 190 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparePriceBar} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" />
                  <YAxis type="category" dataKey="label" fontSize={12} stroke="var(--text-muted)" width={90} />
                  <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                  <Bar dataKey="Price" fill="#0B2545" radius={[0, 8, 8, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Economy 101 Mini-Cards */}
      <div className="grid-2">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 6 }}>
            <Info size={16} color="var(--teal)" /> What is the Repo Rate?
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            The Repo Rate is the interest rate at which commercial banks borrow money from the Reserve Bank of India (RBI). When inflation rises, RBI may raise the repo rate — making loans slightly costlier so spending cools down.
          </p>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 6 }}>
            <Info size={16} color="var(--green)" /> What is GDP in Simple Words?
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>
            GDP (Gross Domestic Product) measures the total value of all goods and services produced in a country in a year — like a giant scorecard of whether farms, shops, factories, and services are growing.
          </p>
        </div>
      </div>
    </div>
  );
}
