import React, { useState, useMemo } from 'react';
import { Landmark, CheckSquare, Square, ArrowRightLeft, CreditCard } from 'lucide-react';
import { PAYMENT_RAILS } from '../data/learningContent.js';
import { calculateBankingCharges, formatINR } from '../utils/financeMath.js';
import { SliderField, TermHelp } from '../components/SharedUI.jsx';
import { useApp } from '../context/AppContext.jsx';

const ACCOUNT_TYPES = [
  {
    name: 'BSBD / Zero-Balance Account',
    bestFor: 'Students, rural & first-time users',
    minBal: '₹0 required',
    perk: 'Free basic banking without shortfall penalties.',
  },
  {
    name: 'Regular Savings Account',
    bestFor: 'Salaried workers & families',
    minBal: '₹2,000 – ₹10,000 (varies by bank & city)',
    perk: 'Earns small interest (~2.5%–4%) with full UPI/ATM access.',
  },
  {
    name: 'Salary Account',
    bestFor: 'Employed professionals',
    minBal: '₹0 while salary credits',
    perk: 'Often comes with free ATM cards & lower fees.',
  },
  {
    name: 'Current Account',
    bestFor: 'Shops & small businesses',
    minBal: 'Higher minimum balance',
    perk: 'Allows frequent daily transactions cleanly separate from home money.',
  },
];

const SAFETY_CHECKLIST = [
  { id: 's1', text: 'Set strong 6-digit screen lock & unique UPI PIN (never birthday/1234).' },
  { id: 's2', text: 'Turn on SMS/Email transaction alerts for every debit.' },
  { id: 's3', text: 'Review active UPI AutoPay mandates once every 3 months.' },
  { id: 's4', text: 'Keep international ATM/online card usage OFF until travelling.' },
  { id: 's5', text: 'Know my bank’s official card-block helpline & 1930 cyber helpline.' },
];

export function BankingHub() {
  const { state, toggleSafetyCheck } = useApp();
  const [transferAmount, setTransferAmount] = useState(25000);
  const [urgent, setUrgent] = useState(true);

  const [accountType, setAccountType] = useState('urban');
  const [avgBalance, setAvgBalance] = useState(4000);
  const [atmExtra, setAtmExtra] = useState(2);
  const [smsAlerts, setSmsAlerts] = useState(true);

  const recommendedRail = useMemo(() => {
    if (transferAmount >= 200000 && urgent) return 'RTGS';
    if (transferAmount <= 100000 && urgent) return 'UPI';
    if (transferAmount <= 500000 && urgent) return 'IMPS';
    return 'NEFT';
  }, [transferAmount, urgent]);

  const charges = useMemo(
    () =>
      calculateBankingCharges({
        accountType,
        avgBalance,
        atmExtraTxns: atmExtra,
        smsAlerts,
        debitAnnualFee: 200,
      }),
    [accountType, avgBalance, atmExtra, smsAlerts]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Account Types */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Landmark size={18} color="var(--teal)" /> Bank Account Types Guide
            </h2>
            <p className="card-subtitle">Pick the right account so you never pay unnecessary fees.</p>
          </div>
          <span className="badge badge-teal">Beginner Friendly</span>
        </div>
        <div className="grid-4">
          {ACCOUNT_TYPES.map((acc) => (
            <div key={acc.name} className="card" style={{ padding: 15, background: 'var(--surface-muted)' }}>
              <div style={{ fontWeight: 800, fontSize: '0.92rem', marginBottom: 4 }}>{acc.name}</div>
              <span className="badge badge-navy" style={{ marginBottom: 8 }}>{acc.minBal}</span>
              <p style={{ fontSize: '0.79rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                <strong>Best for:</strong> {acc.bestFor}
              </p>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{acc.perk}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive UPI vs IMPS vs NEFT vs RTGS Selector */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <ArrowRightLeft size={18} color="var(--teal)" /> UPI, IMPS, NEFT & RTGS Smart Finder <TermHelp termKey="upi" label="UPI" />
            </h2>
            <p className="card-subtitle">Enter an amount and urgency to highlight the ideal payment method.</p>
          </div>
          <span className="badge badge-green">Recommended: {recommendedRail}</span>
        </div>

        <div className="grid-2" style={{ alignItems: 'center', marginBottom: 14 }}>
          <SliderField
            label="Transfer Amount"
            value={transferAmount}
            min={500}
            max={500000}
            step={500}
            prefix="₹"
            onChange={setTransferAmount}
            formatMin="₹500"
            formatMax="₹5L"
          />
          <div className="tabs">
            <button type="button" className={`tab-btn ${urgent ? 'active' : ''}`} onClick={() => setUrgent(true)}>
              Need Instant Transfer
            </button>
            <button type="button" className={`tab-btn ${!urgent ? 'active' : ''}`} onClick={() => setUrgent(false)}>
              Can Wait 30–60 Min
            </button>
          </div>
        </div>

        <div className="grid-4">
          {PAYMENT_RAILS.map((r) => {
            const isBest = r.id === recommendedRail;
            return (
              <div
                key={r.id}
                className="card"
                style={{
                  padding: 15,
                  borderColor: isBest ? 'var(--green-bright)' : 'var(--border)',
                  background: isBest ? 'var(--green-soft)' : 'var(--surface)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <strong style={{ fontSize: '1rem' }}>{r.name}</strong>
                  {isBest && <span className="badge badge-green">Best Match</span>}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 6 }}>{r.full}</div>
                <div style={{ fontSize: '0.79rem', display: 'flex', flexDirection: 'column', gap: 3 }}>
                  <span><strong>Speed:</strong> {r.timing}</span>
                  <span><strong>Cost:</strong> {r.cost}</span>
                  <span><strong>Limit:</strong> {r.limit}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Banking Charges Estimator */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <CreditCard size={18} color="var(--amber)" /> Hidden Banking Charges Estimator
            </h2>
            <p className="card-subtitle">See how low balances & extra ATM withdrawals add up over a year (illustrative).</p>
          </div>
          <span className="badge badge-amber">Illustrative Estimate</span>
        </div>

        <div className="grid-2">
          <div>
            <div className="tabs" style={{ marginBottom: 14 }}>
              {[
                { id: 'urban', label: 'Urban (₹10k min)' },
                { id: 'semiurban', label: 'Semi-Urban (₹5k)' },
                { id: 'rural', label: 'Rural (₹2k)' },
                { id: 'bsbd', label: 'BSBD (₹0)' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`tab-btn ${accountType === t.id ? 'active' : ''}`}
                  onClick={() => setAccountType(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <SliderField label="Your Average Monthly Balance" value={avgBalance} min={0} max={25000} step={500} prefix="₹" onChange={setAvgBalance} />
            <SliderField label="Extra ATM Withdrawals / Month" value={atmExtra} min={0} max={10} step={1} suffix=" txns" onChange={setAtmExtra} />
            <button
              type="button"
              className={`tab-btn ${smsAlerts ? 'active' : ''}`}
              onClick={() => setSmsAlerts((s) => !s)}
            >
              SMS Alert Fee: {smsAlerts ? 'Included' : 'Off'}
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'center' }}>
            <div className="stat-card accent-amber">
              <span className="stat-label">Estimated Yearly Bank Fees</span>
              <span className="stat-value">{formatINR(charges.totalAnnual)}</span>
              <span className="stat-hint">
                Shortfall penalty: {formatINR(charges.annualMinPenalty)} • ATM: {formatINR(charges.annualAtmFee)} • Card: {formatINR(charges.annualDebit)} • SMS: {formatINR(charges.annualSms)}
              </span>
            </div>
            <div className="explain-box">
              <div className="explain-title">Debit vs Credit Card Tip</div>
              <p>
                A <strong>Debit Card</strong> spends your own bank balance. A <strong>Credit Card</strong> borrows money from the bank — great if you pay the <em>full bill</em> on time, very costly (~36–42%/yr) if you carry unpaid dues.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Safety Checklist */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Digital Banking Safety Checklist</h2>
            <p className="card-subtitle">Tick items to earn +5 XP each (saved locally).</p>
          </div>
          <span className="badge badge-green">
            {state.safetyChecklist.length} / {SAFETY_CHECKLIST.length} Done
          </span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {SAFETY_CHECKLIST.map((item) => {
            const done = state.safetyChecklist.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className="module-item live"
                onClick={() => toggleSafetyCheck(item.id)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  background: done ? 'var(--green-soft)' : 'var(--surface)',
                  borderColor: done ? 'var(--green-bright)' : 'var(--border)',
                }}
              >
                {done ? <CheckSquare size={18} color="var(--green)" /> : <Square size={18} color="var(--text-muted)" />}
                <span style={{ fontSize: '0.89rem', fontWeight: 600 }}>{item.text}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
