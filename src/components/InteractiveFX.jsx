import React, { useEffect, useState, useRef } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Trophy,
  ArrowRight,
  X,
} from 'lucide-react';
import { formatINR } from '../utils/financeMath.js';
import { PocketSaathiLogo } from './BrandLogo.jsx';

/** Subtle floating animated background orbs for the Living Money Lab aesthetic */
export function AmbientOrbs() {
  return (
    <div className="ambient-orbs no-print" aria-hidden="true">
      <span className="orb orb-1" />
      <span className="orb orb-2" />
      <span className="orb orb-3" />
    </div>
  );
}

/** Smoothly animates numeric values whenever the user changes an input/slider */
export function AnimatedCounter({ value, formatter = (v) => Math.round(v).toLocaleString('en-IN'), duration = 420 }) {
  const [display, setDisplay] = useState(Number(value) || 0);
  const prevRef = useRef(Number(value) || 0);
  const rafRef = useRef(null);

  useEffect(() => {
    const target = Number(value) || 0;
    const startVal = prevRef.current;
    if (startVal === target) return;

    const startTime = performance.now();
    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - Math.pow(1 - t, 3);
      const current = startVal + (target - startVal) * eased;
      setDisplay(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  return <span className="tabular">{formatter(display)}</span>;
}

/** Dynamic real-time coaching / interruption nudge reacting to user's actual numbers */
export function SmartCoachBanner({ state, navigate, openAIWithPrompt }) {
  const [dismissedKey, setDismissedKey] = useState(null);
  const { loan, budget } = state.snapshots || {};
  const expenseSpent = (state.expenses || []).reduce(
    (sum, e) => sum + (e.type === 'expense' ? Number(e.amount) || 0 : 0),
    0
  );
  const expenseIncome = (state.expenses || []).reduce(
    (sum, e) => sum + (e.type === 'income' ? Number(e.amount) || 0 : 0),
    0
  );

  let alert = null;
  const emiRatio = budget?.income > 0 ? ((loan?.emi || 0) / budget.income) * 100 : 0;

  if (expenseIncome > 0 && expenseSpent > expenseIncome) {
    alert = {
      key: `overspend-${expenseSpent}`,
      variant: 'coral',
      title: 'Pause & Check! Your logged expenses exceed your income',
      body: `You spent ${formatINR(expenseSpent)} vs ${formatINR(expenseIncome)} income. Open Expense Tracker to spot which category grew fastest.`,
      cta: 'Fix Spending',
      route: 'expenses',
      aiPrompt: `My logged expenses (${formatINR(expenseSpent)}) are higher than my income (${formatINR(expenseIncome)}). Help me reduce spending simply.`,
    };
  } else if (emiRatio > 40) {
    alert = {
      key: `high-emi-${Math.round(emiRatio)}`,
      variant: 'amber',
      title: `Heads Up! Your Loan EMI takes ${emiRatio.toFixed(0)}% of your monthly income`,
      body: `Experts suggest keeping EMIs below 35–40% of income (${formatINR(loan.emi)} of ${formatINR(budget.income)}). Try extending tenure or comparing rates in Loans Lab.`,
      cta: 'Open Loans Lab',
      route: 'loans',
      aiPrompt: `My EMI is ${formatINR(loan.emi)} which is ${emiRatio.toFixed(0)}% of my income (${formatINR(budget.income)}). How can I make this safer?`,
    };
  } else if ((budget?.savingsRate || 0) >= 25) {
    alert = {
      key: `great-saver-${Math.round(budget.savingsRate)}`,
      variant: 'green',
      title: `Awesome Habit! You are saving ${budget.savingsRate.toFixed(1)}% of your income`,
      body: `Saving ${formatINR(budget.monthlySavings)} every month builds a strong cushion. Try putting part of it toward a Goal or exploring SIP compounding!`,
      cta: 'Explore Goals',
      route: 'goals',
      aiPrompt: `I save ${formatINR(budget.monthlySavings)} per month (${budget.savingsRate.toFixed(1)}%). How should a beginner split savings between emergency fund and goals?`,
    };
  }

  if (!alert || dismissedKey === alert.key) return null;

  const isCoral = alert.variant === 'coral';
  const isAmber = alert.variant === 'amber';
  const Icon = isCoral || isAmber ? AlertTriangle : CheckCircle2;

  return (
    <div
      className={`coach-banner coach-${alert.variant} anim-pop no-print`}
      role="status"
      aria-live="polite"
    >
      <div className="coach-icon-wrap">
        <Icon size={19} />
      </div>
      <div style={{ flex: 1, minWidth: 200 }}>
        <div className="coach-title">{alert.title}</div>
        <div className="coach-body">{alert.body}</div>
      </div>
      <div className="coach-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(alert.route)}>
          {alert.cta} <ArrowRight size={13} />
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => openAIWithPrompt(alert.aiPrompt)}>
          <PocketSaathiLogo size={16} inline /> Ask AI
        </button>
        <button
          type="button"
          className="icon-btn"
          style={{ width: 30, height: 30 }}
          onClick={() => setDismissedKey(alert.key)}
          aria-label="Dismiss nudge"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

/** Dynamic Financial Health Ring reacting live to all user modules */
export function FinancialHealthRing({ state, navigate }) {
  const { budget, loan } = state.snapshots || {};
  const savingsRate = Math.max(0, Number(budget?.savingsRate) || 0);
  const emiRatio = budget?.income > 0 ? ((Number(loan?.emi) || 0) / budget.income) * 100 : 0;
  const safetyDone = Math.min(1, (state.safetyChecklist?.length || 0) / 5);
  const hasGoals = (state.goals?.length || 0) > 0 ? 1 : 0;
  const quizDone = Math.min(1, Object.keys(state.quizScores || {}).length / 2);

  // Weighted score 0-100
  const score = Math.round(
    Math.min(30, savingsRate * 1.1) +
      Math.max(0, 25 - Math.max(0, emiRatio - 15) * 0.7) +
      safetyDone * 20 +
      hasGoals * 15 +
      quizDone * 10
  );

  const clamped = Math.max(12, Math.min(100, score));
  const color = clamped >= 75 ? '#16a34a' : clamped >= 50 ? '#0d9488' : '#d97706';
  const label = clamped >= 75 ? 'Strong' : clamped >= 50 ? 'Growing' : 'Starter';
  const r = 46;
  const circ = 2 * Math.PI * r;
  const dashOffset = circ * (1 - clamped / 100);

  return (
    <div className="health-ring-card anim-fade-up">
      <div className="health-ring-svg-wrap">
        <svg width="112" height="112" viewBox="0 0 112 112" aria-label={`Financial health score ${clamped} out of 100`}>
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke="var(--surface-muted)"
            strokeWidth="10"
          />
          <circle
            cx="56"
            cy="56"
            r={r}
            fill="none"
            stroke={color}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 56 56)"
            style={{ transition: 'stroke-dashoffset 650ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease' }}
          />
        </svg>
        <div className="health-ring-center">
          <strong className="tabular" style={{ fontSize: '1.45rem', color }}>
            {clamped}
          </strong>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            {label}
          </span>
        </div>
      </div>

      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ fontWeight: 800, fontSize: '1rem', marginBottom: 4 }}>
          Live Financial Readiness Score
        </div>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 10 }}>
          Updates automatically as you adjust Savings, Loans, Goals, Safety Checklist, and Quizzes.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <button type="button" className="badge badge-teal" style={{ border: 'none', cursor: 'pointer' }} onClick={() => navigate('savings')}>
            Savings: {savingsRate.toFixed(0)}%
          </button>
          <button type="button" className="badge badge-amber" style={{ border: 'none', cursor: 'pointer' }} onClick={() => navigate('loans')}>
            EMI Load: {emiRatio.toFixed(0)}%
          </button>
          <button type="button" className="badge badge-green" style={{ border: 'none', cursor: 'pointer' }} onClick={() => navigate('safety')}>
            Safety: {state.safetyChecklist?.length || 0} checked
          </button>
        </div>
      </div>
    </div>
  );
}

/** Celebratory Level-Up Overlay when user earns enough XP to reach a new level */
export function LevelUpOverlay({ level, name, onClose }) {
  if (!level) return null;
  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card anim-pop levelup-card" onClick={(e) => e.stopPropagation()} style={{ textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div className="confetti-burst" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <span
              key={i}
              className="confetti-piece"
              style={{
                left: `${4 + ((i * 4.1) % 92)}%`,
                animationDelay: `${(i % 6) * 0.07}s`,
                background: ['#0d9488', '#22c55e', '#f59e0b', '#0284c7', '#ec4899'][i % 5],
              }}
            />
          ))}
        </div>
        <div className="levelup-trophy">
          <Trophy size={34} />
        </div>
        <span className="badge badge-amber" style={{ marginBottom: 8 }}>Milestone Unlocked!</span>
        <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: 6 }}>
          Level {level} Reached!
        </h2>
        <p style={{ fontSize: '0.94rem', color: 'var(--text-secondary)', marginBottom: 18 }}>
          Awesome job, <strong>{name}</strong>! Keep exploring labs, logging goals, and learning smarter money habits.
        </p>
        <button type="button" className="btn btn-primary" onClick={onClose}>
          Keep Learning <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
