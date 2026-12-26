import React, { useEffect, useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { RefreshCw, ArrowLeftRight, WifiOff, Wifi } from 'lucide-react';
import {
  SUPPORTED_CURRENCIES,
  fetchLatestRates,
  getOfflineCrossRates,
} from '../services/currencyService.js';
import { formatCurrency, buildFxSensitivity } from '../utils/financeMath.js';
import { CalcToolbar, ChartTooltip } from '../components/SharedUI.jsx';
import { useApp } from '../context/AppContext.jsx';

export function CurrencyLab() {
  const { saveScenario } = useApp();
  const [from, setFrom] = useState('INR');
  const [to, setTo] = useState('USD');
  const [amount, setAmount] = useState(10000);
  const [rateData, setRateData] = useState({
    mode: 'offline',
    rates: getOfflineCrossRates('INR'),
    provider: 'Offline Editable Reference',
    updatedAt: null,
  });
  const [manualRate, setManualRate] = useState('');
  const [loading, setLoading] = useState(false);

  const loadRates = async (baseCode, force = false) => {
    setLoading(true);
    const data = await fetchLatestRates(baseCode, force);
    setRateData(data);
    setManualRate('');
    setLoading(false);
  };

  useEffect(() => {
    loadRates(from, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from]);

  const baseRate = rateData.rates?.[to] ?? 0;
  const isManual = manualRate !== '' && Number(manualRate) > 0;
  const effectiveRate = isManual ? Number(manualRate) : baseRate;
  const converted = amount * effectiveRate;

  const comparisonChart = useMemo(() => {
    return SUPPORTED_CURRENCIES.filter((c) => c.code !== from)
      .slice(0, 6)
      .map((c) => ({
        currency: c.code,
        value: Number((amount * (rateData.rates?.[c.code] || 0)).toFixed(2)),
      }));
  }, [amount, from, rateData.rates]);

  const sensitivityChart = useMemo(
    () => buildFxSensitivity(amount, effectiveRate),
    [amount, effectiveRate]
  );

  const swap = () => {
    setFrom(to);
    setTo(from);
    setManualRate('');
  };

  const badgeText = isManual
    ? 'User-Provided Rate'
    : rateData.mode === 'live'
      ? `Live • ${rateData.provider}`
      : 'Offline Editable Reference (Not Live)';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <CalcToolbar
        badges={[
          { text: badgeText, variant: rateData.mode === 'live' && !isManual ? 'green' : 'amber' },
          { text: 'Secure Backend Proxy Ready', variant: 'teal' },
        ]}
        onReset={() => {
          setFrom('INR');
          setTo('USD');
          setAmount(10000);
          setManualRate('');
        }}
        onSave={() =>
          saveScenario(
            'Currency Converter',
            `${amount} ${from} → ${to}`,
            `Converted ${formatCurrency(converted, to)} @ rate ${effectiveRate.toFixed(6)} (${badgeText})`
          )
        }
        aiPrompt="Explain how currency exchange rates and bank FX markup affect travellers and students."
      />

      {rateData.mode === 'offline' && (
        <div className="notice-box">
          <WifiOff size={18} color="var(--amber)" style={{ flexShrink: 0 }} />
          <div>
            <strong>Offline Estimate Mode:</strong> Live backend endpoint (<code>/api/currency/latest</code>) is not connected right now, so these numbers are <strong>editable reference estimates</strong> — NOT live market rates. Start the optional Node backend with <code>EXCHANGE_RATE_API_KEY</code> in <code>server/.env</code> for live ExchangeRate-API updates.
          </div>
        </div>
      )}

      {rateData.mode === 'live' && (
        <div className="explain-box" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Wifi size={17} color="var(--green)" />
          <span>
            Live rates fetched from <strong>{rateData.provider}</strong>
            {rateData.updatedAt ? ` • Last updated: ${rateData.updatedAt}` : ''}
            {rateData.fromCache ? ' (cached)' : ''}
          </span>
        </div>
      )}

      <div className="calc-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Convert Currency</h2>
              <p className="card-subtitle">Change amount, pair, or type your own rate.</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => loadRates(from, true)}
              disabled={loading}
            >
              <RefreshCw size={14} /> {loading ? 'Checking...' : 'Refresh'}
            </button>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="fx-amount">Amount to Convert</label>
            <input
              id="fx-amount"
              type="number"
              className="text-input tabular"
              min={0}
              value={amount}
              onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 8, alignItems: 'end', marginBottom: 14 }}>
            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="fx-from">From</label>
              <select id="fx-from" className="select-input" value={from} onChange={(e) => setFrom(e.target.value)}>
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="icon-btn"
              onClick={swap}
              title="Swap currencies"
              aria-label="Swap currencies"
              style={{ marginBottom: 2 }}
            >
              <ArrowLeftRight size={16} />
            </button>

            <div className="field" style={{ marginBottom: 0 }}>
              <label className="field-label" htmlFor="fx-to">To</label>
              <select id="fx-to" className="select-input" value={to} onChange={(e) => setTo(e.target.value)}>
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="fx-manual">
              Optional Manual Exchange Rate (1 {from} = ? {to})
            </label>
            <input
              id="fx-manual"
              type="number"
              step="0.0001"
              className="text-input tabular"
              placeholder={`Current ${isManual ? 'manual' : rateData.mode}: ${baseRate}`}
              value={manualRate}
              onChange={(e) => setManualRate(e.target.value)}
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="grid-2">
            <div className="stat-card accent-teal">
              <span className="stat-label">Converted Amount ({to})</span>
              <span className="stat-value">{formatCurrency(converted, to)}</span>
              <span className="stat-hint">From {formatCurrency(amount, from)}</span>
            </div>
            <div className="stat-card accent-navy">
              <span className="stat-label">Exchange Rate Used</span>
              <span className="stat-value" style={{ fontSize: '1.25rem' }}>
                1 {from} = {effectiveRate.toFixed(6)} {to}
              </span>
              <span className="stat-hint">{badgeText}</span>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>
              What-If Rate Sensitivity (-10% to +10% change in {to})
            </h3>
            <div className="chart-box-sm">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sensitivityChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="shift" fontSize={11} stroke="var(--text-muted)" />
                  <YAxis fontSize={11} stroke="var(--text-muted)" width={64} />
                  <Tooltip content={<ChartTooltip formatter={(v) => formatCurrency(v, to)} />} />
                  <Line type="monotone" dataKey="converted" name={`Value in ${to}`} stroke="#0D9488" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ fontSize: '0.96rem', marginBottom: 10 }}>
              Same {formatCurrency(amount, from)} in Other Currencies
            </h3>
            <div className="chart-box-sm">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="currency" fontSize={12} stroke="var(--text-muted)" />
                  <YAxis fontSize={11} stroke="var(--text-muted)" width={64} />
                  <Tooltip content={<ChartTooltip />} />
                  <Bar dataKey="value" name="Converted Value" fill="#0B2545" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
