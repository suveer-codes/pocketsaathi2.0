import React, { useState } from 'react';
import { ShieldAlert, PhoneCall, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import { SCAM_SCENARIOS } from '../data/learningContent.js';
import { useApp } from '../context/AppContext.jsx';

const FRAUD_GUIDES = [
  { title: 'UPI Collect / QR Scam', tip: 'You ONLY enter your UPI PIN to SEND money — never to receive refunds or prizes.' },
  { title: 'OTP / Voice Call Fraud', tip: 'Real bank officers never ask for 6-digit OTPs, CVV, or ATM PINs.' },
  { title: 'Fake KYC / Power Cut SMS', tip: 'Ignore panic deadlines & shortened links; open official apps directly.' },
  { title: 'Telegram Stock / Crypto Tips', tip: 'Any message promising "guaranteed double money" is a scam.' },
  { title: 'Predatory Loan Apps', tip: 'Only borrow from RBI-regulated banks/NBFCs — never grant contact/photo permissions.' },
  { title: 'Fake Part-Time Job Tasks', tip: 'Real employers pay salaries; they never ask for "deposit to unlock tasks."' },
  { title: 'Credit Card Skimming', tip: 'Never let waiters or strangers take your card out of sight; enable tap limits.' },
  { title: 'Screen-Share App Trap', tip: 'Never install AnyDesk/TeamViewer/RustDesk when a caller claims to fix banking.' },
];

export function SafetyCenter() {
  const { addXP, showToast } = useApp();
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null); // true (scam) | false (safe) | null
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const current = SCAM_SCENARIOS[index];

  const handleGuess = (guessIsScam) => {
    if (picked !== null) return;
    setPicked(guessIsScam);
    if (guessIsScam === current.isScam) {
      setScore((s) => s + 1);
      addXP(15);
    }
  };

  const next = () => {
    if (index + 1 >= SCAM_SCENARIOS.length) {
      setDone(true);
      showToast(`Scam Detective finished! Score: ${score}/${SCAM_SCENARIOS.length}`);
    } else {
      setIndex((i) => i + 1);
      setPicked(null);
    }
  };

  const restart = () => {
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Emergency Banner */}
      <section className="safety-box" style={{ alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', padding: '16px 20px' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <PhoneCall size={24} color="var(--coral)" style={{ flexShrink: 0 }} />
          <div>
            <strong style={{ fontSize: '0.98rem' }}>Lost money to an online financial scam in India?</strong>
            <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Act within minutes! Call the official National Cyber Crime Helpline <strong>1930</strong> & report at <strong>cybercrime.gov.in</strong>.
            </div>
          </div>
        </div>
        <span className="badge badge-coral" style={{ fontSize: '0.88rem', padding: '6px 14px' }}>
          Helpline: 1930
        </span>
      </section>

      {/* Interactive Scam Scenario Simulator */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <ShieldAlert size={18} color="var(--coral)" /> Interactive Scam Scenario Simulator
            </h2>
            <p className="card-subtitle">Inspect each message like a detective — Safe or Scam?</p>
          </div>
          <span className="badge badge-teal">
            Scenario {Math.min(index + 1, SCAM_SCENARIOS.length)} / {SCAM_SCENARIOS.length} • Score {score}
          </span>
        </div>

        {done ? (
          <div style={{ textAlign: 'center', padding: '20px 10px' }}>
            <h3 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 6 }}>
              Cyber Safety Score: {score} / {SCAM_SCENARIOS.length}
            </h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>
              {score >= 5
                ? 'Sharp eyes! You spotted almost every scammer tactic.'
                : 'Good practice — review the red flag cards below to stay completely safe.'}
            </p>
            <button type="button" className="btn btn-primary" onClick={restart}>
              <RefreshCw size={15} /> Replay Simulator
            </button>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div
              className="card"
              style={{
                background: 'var(--surface-muted)',
                borderLeft: '4px solid var(--navy)',
                padding: 18,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                <span className="badge badge-navy">{current.channel}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  From: {current.sender}
                </span>
              </div>
              <p style={{ fontSize: '1rem', fontWeight: 600, lineHeight: 1.55 }}>{current.message}</p>
            </div>

            {picked === null ? (
              <div className="grid-2">
                <button type="button" className="btn btn-danger-soft" style={{ padding: 14 }} onClick={() => handleGuess(true)}>
                  <ShieldAlert size={18} /> This is a SCAM
                </button>
                <button type="button" className="btn btn-mint" style={{ padding: 14 }} onClick={() => handleGuess(false)}>
                  <CheckCircle2 size={18} /> This looks SAFE
                </button>
              </div>
            ) : (
              <div className="card" style={{ borderColor: picked === current.isScam ? 'var(--green-bright)' : 'var(--coral)', background: picked === current.isScam ? 'var(--green-soft)' : 'var(--coral-soft)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 8 }}>
                  {picked === current.isScam ? (
                    <>
                      <CheckCircle2 size={19} color="var(--green)" /> Spot on! It is {current.isScam ? 'a SCAM' : 'SAFE'}. (+15 XP)
                    </>
                  ) : (
                    <>
                      <XCircle size={19} color="var(--coral)" /> Careful! This message is actually {current.isScam ? 'a SCAM' : 'SAFE'}.
                    </>
                  )}
                </div>
                <ul style={{ margin: '0 0 10px 18px', fontSize: '0.86rem', display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {current.redFlags.map((flag) => (
                    <li key={flag}>{flag}</li>
                  ))}
                </ul>
                <div style={{ fontSize: '0.85rem', marginBottom: 12 }}>
                  <strong>Best Action:</strong> {current.safeAction}
                </div>
                <button type="button" className="btn btn-navy btn-sm" onClick={next}>
                  {index + 1 >= SCAM_SCENARIOS.length ? 'View Final Score' : 'Next Scenario →'}
                </button>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 8 Fraud Prevention Cards */}
      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 12 }}>Top 8 Financial Scam Types & Golden Rules</h2>
        <div className="grid-4">
          {FRAUD_GUIDES.map((f) => (
            <div key={f.title} className="card" style={{ padding: 14, background: 'var(--surface-muted)' }}>
              <div style={{ fontWeight: 800, fontSize: '0.9rem', marginBottom: 5 }}>{f.title}</div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{f.tip}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
