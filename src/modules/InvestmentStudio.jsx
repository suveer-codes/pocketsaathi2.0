import React, { useState, useMemo, useEffect } from 'react';
import {
  ResponsiveContainer,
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
import { TrendingUp, AlertTriangle, Shield, Coins, LineChart as LineIcon } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { calculateInvestment, formatINR, formatCompactINR } from '../utils/financeMath.js';
import { SliderField, CalcToolbar, TermHelp, ChartTooltip } from '../components/SharedUI.jsx';

const ASSET_GUIDES = [
  {
    icon: Shield,
    title: 'Bonds & Govt Securities',
    risk: 'Low Risk',
    badge: 'green',
    desc: 'Lending money to the Government or strong companies for predictable fixed interest.',
  },
  {
    icon: Coins,
    title: 'Gold (SGB / ETF / Digital)',
    risk: 'Moderate Risk',
    badge: 'amber',
    desc: 'Traditional inflation hedge. Watch out for making charges when buying physical jewellery.',
  },
  {
    icon: TrendingUp,
    title: 'Mutual Funds (SIP)',
    risk: 'Moderate–High Risk',
    badge: 'teal',
    desc: 'A basket of stocks or bonds managed by professionals. Great for 5+ year long-term goals.',
  },
  {
    icon: LineIcon,
    title: 'Direct Stocks (Equity)',
    risk: 'High Risk',
    badge: 'coral',
    desc: 'Owning a tiny slice of real companies. High growth potential, but can swing down sharply.',
  },
];

export function InvestmentStudio() {
  const { updateSnapshot, saveScenario } = useApp();
  const [initialAmount, setInitialAmount] = useState(50000);
  const [monthlySIP, setMonthlySIP] = useState(5000);
  const [annualReturn, setAnnualReturn] = useState(12);
  const [years, setYears] = useState(10);
  const [showCompare, setShowCompare] = useState(false);
  const [altReturn, setAltReturn] = useState(7);

  const result = useMemo(
    () => calculateInvestment({ initialAmount, monthlySIP, annualReturn, years }),
    [initialAmount, monthlySIP, annualReturn, years]
  );

  const compareResult = useMemo(
    () => calculateInvestment({ initialAmount, monthlySIP, annualReturn: altReturn, years }),
    [initialAmount, monthlySIP, altReturn, years]
  );

  useEffect(() => {
    updateSnapshot('investment', {
      initialAmount,
      monthlySIP,
      annualReturn,
      years,
      totalInvested: result.totalInvested,
      estimatedValue: result.estimatedValue,
    });
  }, [initialAmount, monthlySIP, annualReturn, years, result.totalInvested, result.estimatedValue, updateSnapshot]);

  const riskProfiles = [
    { label: 'Conservative (6.5%)', rate: 6.5 },
    { label: 'Balanced (10%)', rate: 10 },
    { label: 'Growth Equity (12%)', rate: 12 },
  ];

  const comparisonSeries = result.yearlyData.map((row, i) => ({
    year: row.year,
    ScenarioA: row.compoundValue,
    ScenarioB: compareResult.yearlyData[i]?.compoundValue ?? 0,
  }));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CalcToolbar
        badges={[
          { text: 'User Input', variant: 'navy' },
          { text: 'Hypothetical • Not Guaranteed', variant: 'amber' },
        ]}
        onReset={() => {
          setInitialAmount(50000);
          setMonthlySIP(5000);
          setAnnualReturn(12);
          setYears(10);
        }}
        showCompare={showCompare}
        onToggleCompare={() => setShowCompare((s) => !s)}
        onSave={() =>
          saveScenario(
            'Investment Studio',
            `SIP ${formatINR(monthlySIP)}/mo • ${years} yrs`,
            `Invested ${formatINR(result.totalInvested)} → Est. ${formatINR(result.estimatedValue)} @ ${annualReturn}% (hypothetical)`
          )
        }
        aiPrompt="Explain my SIP projection and why compound interest beats simple interest over time."
      />

      <div className="notice-box">
        <AlertTriangle size={18} color="var(--amber)" style={{ flexShrink: 0 }} />
        <div>
          <strong>Educational Disclaimer:</strong> Projected returns shown below are purely{' '}
          <strong>hypothetical mathematical illustrations</strong>, not guaranteed returns. Market investments carry risk of loss.
        </div>
      </div>

      {/* Risk Profile Quick Selector */}
      <div className="tabs">
        {riskProfiles.map((p) => (
          <button
            key={p.label}
            type="button"
            className={`tab-btn ${annualReturn === p.rate ? 'active' : ''}`}
            onClick={() => setAnnualReturn(p.rate)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="calc-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">SIP & Compounding Controls</h2>
              <p className="card-subtitle">Adjust time & rate to see the compounding snowball.</p>
            </div>
          </div>

          <SliderField label="Initial Lump Sum" value={initialAmount} min={0} max={2000000} step={10000} prefix="₹" onChange={setInitialAmount} formatMin="₹0" formatMax="₹20L" />
          <SliderField label="Monthly SIP Amount" value={monthlySIP} min={0} max={100000} step={500} prefix="₹" termKey="sip" onChange={setMonthlySIP} formatMin="₹0" formatMax="₹1L" />
          <SliderField label="Expected Annual Return" value={annualReturn} min={0} max={20} step={0.5} suffix="%" termKey="compounding" onChange={setAnnualReturn} />
          <SliderField label="Investment Duration (Years)" value={years} min={1} max={35} step={1} suffix=" yrs" onChange={setYears} />

          <div className="explain-box" style={{ marginTop: 10 }}>
            <div className="explain-title">What Compounding Did Here</div>
            <p>
              You invested <strong>{formatINR(result.totalInvested)}</strong>. With simple interest,
              it would be <strong>{formatINR(result.simpleValue)}</strong>. With{' '}
              <TermHelp termKey="compounding" label="compounding" />, it grows to{' '}
              <strong>{formatINR(result.estimatedValue)}</strong> — an extra{' '}
              <strong>{formatINR(result.compoundingBonus)}</strong> earned from interest-on-interest!
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-3">
            <div className="stat-card accent-navy">
              <span className="stat-label">Total Invested</span>
              <span className="stat-value">{formatINR(result.totalInvested)}</span>
              <span className="stat-hint">Out of your pocket</span>
            </div>
            <div className="stat-card accent-green">
              <span className="stat-label">Estimated Wealth Gains</span>
              <span className="stat-value">{formatINR(result.estimatedGains)}</span>
              <span className="stat-hint">Wealth multiple: {result.wealthMultiple.toFixed(2)}×</span>
            </div>
            <div className="stat-card accent-teal">
              <span className="stat-label">Est. Future Value</span>
              <span className="stat-value">{formatINR(result.estimatedValue)}</span>
              <span className="stat-hint">After {years} yrs (hypothetical)</span>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>
              Compound Growth vs Simple Interest vs Amount Invested
            </h3>
            <div className="chart-box">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.yearlyData}>
                  <defs>
                    <linearGradient id="compGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0D9488" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0D9488" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="year" fontSize={11} stroke="var(--text-muted)" />
                  <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={64} />
                  <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                  <Legend />
                  <Area type="monotone" dataKey="compoundValue" name="Compound Value" stroke="#0D9488" strokeWidth={2.6} fill="url(#compGrad)" />
                  <Area type="monotone" dataKey="simpleValue" name="Simple Interest" stroke="#F59E0B" strokeWidth={2} fillOpacity={0} strokeDasharray="5 4" />
                  <Area type="monotone" dataKey="invested" name="Amount Invested" stroke="#0B2545" strokeWidth={2} fill="#0B2545" fillOpacity={0.08} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Comparison Mode */}
      {showCompare && (
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Scenario Comparison: {annualReturn}% vs {altReturn}%</h2>
              <p className="card-subtitle">See the real gap between low-return deposits and long-term growth rates.</p>
            </div>
          </div>
          <SliderField label="Scenario B Annual Return" value={altReturn} min={0} max={20} step={0.5} suffix="%" onChange={setAltReturn} />
          <div className="chart-box-sm">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="year" fontSize={11} stroke="var(--text-muted)" />
                <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={64} />
                <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                <Legend />
                <Bar dataKey="ScenarioA" name={`Scenario A (${annualReturn}%)`} fill="#0D9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="ScenarioB" name={`Scenario B (${altReturn}%)`} fill="#0B2545" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Beginner Asset Class Cards */}
      <div className="card">
        <h2 className="card-title" style={{ marginBottom: 12 }}>Where Ordinary People Invest (Risk vs Return)</h2>
        <div className="grid-4">
          {ASSET_GUIDES.map((a) => {
            const Icon = a.icon;
            return (
              <div key={a.title} className="card" style={{ padding: 15, background: 'var(--surface-muted)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <Icon size={18} color="var(--teal)" />
                  <span className={`badge badge-${a.badge}`}>{a.risk}</span>
                </div>
                <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: 4 }}>{a.title}</div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{a.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
