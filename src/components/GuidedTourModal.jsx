import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Compass,
  Volume2,
  VolumeX,
  ArrowRight,
  PiggyBank,
  Wallet,
  Target,
  Landmark,
  ShieldCheck,
  GraduationCap,
  Search,
  BookOpen,
  Calculator,
  CheckCircle2,
  LayoutDashboard,
  TrendingUp,
  CreditCard,
  Receipt,
  Flame,
  ArrowLeftRight,
  Gamepad2,
  Settings,
  Keyboard,
  Wrench,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { GLOSSARY } from '../data/glossary.js';
import { formatINR } from '../utils/financeMath.js';
import { speakText, stopSpeaking, isSpeechSupported } from '../services/voiceHelper.js';
import { PocketSaathiLogo } from './BrandLogo.jsx';

const TOUR_STEPS = [
  {
    route: 'home',
    icon: LayoutDashboard,
    title: 'Welcome! How to use PocketSaathi 2.0',
    rule: 'Input → Live Formula → Dynamic Chart → Simple Explanation',
    text: 'Tap any colored slider or button to watch the numbers and charts change immediately. Nothing here uses real money or bank details — it is 100% safe practice!',
    aiPrompt: 'I am completely new to finance. Give me a simple 3-step roadmap to start learning on PocketSaathi 2.0.',
  },
  {
    route: 'savings',
    icon: PiggyBank,
    title: 'Plan Monthly Savings & Budget',
    rule: '50% Needs • 30% Wants • 20% Savings',
    text: 'Enter your monthly income and regular costs (food, rent, travel). The chart shows how much you can save safely every month and your 6-month emergency fund target.',
    aiPrompt: 'Explain the 50/30/20 budget rule using an example for a beginner.',
  },
  {
    route: 'expenses',
    icon: Wallet,
    title: 'Track Daily Spending',
    rule: 'Income − Total Expenses = Net Balance',
    text: 'Write down every small expense to see where money disappears. You can filter by Income or Expense, check your category donut chart, and download a CSV report.',
    aiPrompt: 'How do I stop small daily expenses from draining my monthly savings?',
  },
  {
    route: 'goals',
    icon: Target,
    title: 'Set Your Personal Goals',
    rule: 'Months Left = (Target − Saved) ÷ Monthly Contribution',
    text: 'Create a goal like college fees, bicycle, or emergency fund. Tap +₹1,000 whenever you save and watch your progress bar and target completion month update live!',
    aiPrompt: 'How should I prioritize between an emergency fund and a personal goal like a laptop?',
  },
  {
    route: 'loans',
    icon: CreditCard,
    title: 'Understand Loan EMI Before Borrowing',
    rule: 'Keep all EMIs below 30–35% of monthly income',
    text: 'Move the loan amount and interest sliders to see the exact monthly installment and total interest before signing any loan. Compare Scenario A vs B to save lakhs.',
    aiPrompt: 'Explain how reducing-balance loan EMI works in simple words.',
  },
  {
    route: 'simulator',
    icon: Gamepad2,
    title: 'Money Life Simulator',
    rule: 'Practice real-life decisions with virtual rupees',
    text: 'Pick a character (Student, Professional, Family, Shop Owner, or First-Timer) and make choices step-by-step while watching your Cash, Savings, Debt, and Wisdom Score react live!',
    aiPrompt: 'What is the biggest money mistake college students make and how can they avoid it?',
  },
  {
    route: 'safety',
    icon: ShieldCheck,
    title: 'Practice Spotting Scams',
    rule: 'UPI PIN is ONLY for sending money • Fraud Helpline: 1930',
    text: 'Test yourself on fake OTP, QR, and SMS messages. Remember: never share your PIN, OTP, or install screen-sharing apps for anyone!',
    aiPrompt: 'List the top 3 UPI and OTP scam tricks happening in India right now.',
  },
  {
    route: 'learning',
    icon: GraduationCap,
    title: 'Quizzes & 95-Module Explorer',
    rule: '+20 XP per correct quiz answer',
    text: 'Take short topic quizzes to earn XP badges, read the Easy Step-by-Step Guide with voice playback, or browse all 95 modules neatly grouped into 10 categories.',
    aiPrompt: 'Give me 3 quick practice tips to remember compound interest and inflation.',
  },
];

const QUICK_NAV_ITEMS = [
  { id: 'home', label: 'Home Dashboard', icon: LayoutDashboard },
  { id: 'banking', label: 'Banking & Services', icon: Landmark },
  { id: 'savings', label: 'Savings & Budgeting', icon: PiggyBank },
  { id: 'investments', label: 'Investment Studio', icon: TrendingUp },
  { id: 'loans', label: 'Loans & Credit', icon: CreditCard },
  { id: 'tax', label: 'Tax & Gov Services', icon: Receipt },
  { id: 'inflation', label: 'Inflation & Economy', icon: Flame },
  { id: 'currency', label: 'Currency Converter', icon: ArrowLeftRight },
  { id: 'goals', label: 'Goals Planner', icon: Target },
  { id: 'expenses', label: 'Expense Tracker', icon: Wallet },
  { id: 'tools', label: 'Smart Calculators', icon: Wrench },
  { id: 'schemes', label: 'Govt Schemes', icon: Building2 },
  { id: 'simulator', label: 'Money Life Simulator', icon: Gamepad2 },
  { id: 'safety', label: 'Fraud & Safety Center', icon: ShieldCheck },
  { id: 'learning', label: 'Quizzes & 95 Roadmap', icon: GraduationCap },
  { id: 'settings', label: 'Language & Settings', icon: Settings },
];

export function GuidedTourModal({ open, onClose }) {
  const { state, activeRoute, navigate, openAIWithPrompt } = useApp();
  const [hubTab, setHubTab] = useState('tour'); // 'tour' | 'glossary' | 'math' | 'nav'
  const [step, setStep] = useState(0);
  const [speaking, setSpeaking] = useState(false);

  // Glossary search state
  const [termQuery, setTermQuery] = useState('');
  const [activeGlossaryKey, setActiveGlossaryKey] = useState('emi');

  // Quick Math Scratchpad state
  const [mathMode, setMathMode] = useState('rule72'); // 'rule72' | 'split' | 'si'
  const [rate72, setRate72] = useState(8);
  const [splitIncome, setSplitIncome] = useState(25000);
  const [siPrincipal, setSiPrincipal] = useState(10000);
  const [siRate, setSiRate] = useState(7);
  const [siYears, setSiYears] = useState(3);

  // Context-aware: start Guided Tour on the exact module the user is currently viewing!
  useEffect(() => {
    if (open) {
      const idx = TOUR_STEPS.findIndex((s) => s.route === activeRoute);
      setStep(idx >= 0 ? idx : 0);
    } else {
      stopSpeaking();
      setSpeaking(false);
    }
  }, [open, activeRoute]);

  // Keyboard navigation inside modal (Esc closes, Left/Right switches tour steps)
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (hubTab === 'tour' && e.key === 'ArrowRight') {
        setStep((s) => Math.min(TOUR_STEPS.length - 1, s + 1));
      } else if (hubTab === 'tour' && e.key === 'ArrowLeft') {
        setStep((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, hubTab, onClose]);

  const glossaryEntries = useMemo(() => {
    const q = termQuery.trim().toLowerCase();
    return Object.entries(GLOSSARY).filter(([k, val]) => {
      if (!q) return true;
      return (
        k.toLowerCase().includes(q) ||
        val.term.toLowerCase().includes(q) ||
        val.short.toLowerCase().includes(q)
      );
    });
  }, [termQuery]);

  if (!open) return null;

  const current = TOUR_STEPS[step];
  const Icon = current.icon;
  const activeTerm = GLOSSARY[activeGlossaryKey] || GLOSSARY.emi;
  const visitedCount = QUICK_NAV_ITEMS.filter((n) => (state.visitedModules || []).includes(n.id)).length;

  const toggleRead = (text) => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
    } else {
      setSpeaking(true);
      speakText(text, state.lang, () => setSpeaking(false));
    }
  };

  const doubleYears = rate72 > 0 ? (72 / rate72).toFixed(1) : '—';
  const siEarned = (siPrincipal * siRate * siYears) / 100;

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-label="Guide Me Learning Hub">
      <div className="modal-card guide-hub-modal anim-pop" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, marginBottom: 14 }}>
          <div>
            <span className="badge badge-teal" style={{ marginBottom: 6 }}>
              <Compass size={12} /> Interactive Learning Hub
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>
              Guide Me &amp; Smart Tools
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {/* 4-Tab Bar */}
        <div className="guide-hub-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={hubTab === 'tour'}
            className={`guide-hub-tab ${hubTab === 'tour' ? 'active' : ''}`}
            onClick={() => { stopSpeaking(); setSpeaking(false); setHubTab('tour'); }}
          >
            <Compass size={14} /> <span>Guided Tour</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={hubTab === 'glossary'}
            className={`guide-hub-tab ${hubTab === 'glossary' ? 'active' : ''}`}
            onClick={() => { stopSpeaking(); setSpeaking(false); setHubTab('glossary'); }}
          >
            <BookOpen size={14} /> <span>Term Search</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={hubTab === 'math'}
            className={`guide-hub-tab ${hubTab === 'math' ? 'active' : ''}`}
            onClick={() => { stopSpeaking(); setSpeaking(false); setHubTab('math'); }}
          >
            <Calculator size={14} /> <span>Quick Math</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={hubTab === 'nav'}
            className={`guide-hub-tab ${hubTab === 'nav' ? 'active' : ''}`}
            onClick={() => { stopSpeaking(); setSpeaking(false); setHubTab('nav'); }}
          >
            <Keyboard size={14} /> <span>Quick Nav</span>
          </button>
        </div>

        {/* TAB 1: CONTEXT-AWARE GUIDED TOUR */}
        {hubTab === 'tour' && (
          <div className="anim-fade-up">
            <div className="sim-step-dots" style={{ marginBottom: 12 }}>
              {TOUR_STEPS.map((st, idx) => (
                <button
                  key={st.route}
                  type="button"
                  className={`sim-dot ${idx === step ? 'current' : idx < step ? 'done' : ''}`}
                  onClick={() => { stopSpeaking(); setSpeaking(false); setStep(idx); }}
                  title={st.title}
                >
                  {idx + 1}
                </button>
              ))}
            </div>

            <div className="progress-track" style={{ marginBottom: 14, height: 6 }}>
              <div className="progress-fill" style={{ width: `${((step + 1) / TOUR_STEPS.length) * 100}%` }} />
            </div>

            <h3 style={{ fontSize: '1.12rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Icon size={20} color="var(--teal)" /> {current.title}
            </h3>

            <div className="guide-rule-pill">
              <PocketSaathiLogo size={18} inline />
              <span>{current.rule}</span>
            </div>

            <div className="explain-box" style={{ fontSize: '0.92rem', lineHeight: 1.6, marginBottom: 14 }}>
              {current.text}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {isSpeechSupported() && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleRead(`${current.title}. ${current.rule}. ${current.text}`)}
                  >
                    {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{speaking ? 'Stop' : 'Listen'}</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-mint btn-sm"
                  onClick={() => { navigate(current.route); onClose(); }}
                >
                  Open This Lab <ArrowRight size={14} />
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => { onClose(); openAIWithPrompt(current.aiPrompt); }}
                >
                  <PocketSaathiLogo size={16} inline /> Try With AI
                </button>
              </div>

              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={step === 0}
                  onClick={() => { stopSpeaking(); setSpeaking(false); setStep((s) => Math.max(0, s - 1)); }}
                >
                  Prev
                </button>
                {step < TOUR_STEPS.length - 1 ? (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => { stopSpeaking(); setSpeaking(false); setStep((s) => s + 1); }}
                  >
                    Next <ArrowRight size={14} />
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
                    Start Learning!
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INSTANT GLOSSARY TERM SEARCH */}
        {hubTab === 'glossary' && (
          <div className="anim-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="auth-input-wrap">
              <Search size={15} className="auth-input-icon" />
              <input
                type="text"
                className="auth-input"
                placeholder="Search EMI, SIP, Inflation, CIBIL, UPI, GST..."
                value={termQuery}
                onChange={(e) => setTermQuery(e.target.value)}
                autoFocus
              />
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {glossaryEntries.map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  className={`tab-btn ${activeGlossaryKey === key ? 'active' : ''}`}
                  style={{ fontSize: '0.78rem', padding: '5px 10px' }}
                  onClick={() => { stopSpeaking(); setSpeaking(false); setActiveGlossaryKey(key); }}
                >
                  {item.term.split(' (')[0]}
                </button>
              ))}
            </div>

            <div className="explain-box" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: '1rem', color: 'var(--teal-dark)' }}>{activeTerm.term}</strong>
                {isSpeechSupported() && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => toggleRead(`${activeTerm.term}. ${activeTerm.short}. Example: ${activeTerm.example}`)}
                  >
                    {speaking ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    <span>{speaking ? 'Stop' : 'Listen'}</span>
                  </button>
                )}
              </div>
              <p style={{ fontSize: '0.88rem' }}>{activeTerm.short}</p>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                <strong>Example:</strong> {activeTerm.example}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                <strong>Tip:</strong> {activeTerm.tip}
              </div>
              {activeTerm.faq && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border)', paddingTop: 6 }}>
                  <strong>Q:</strong> {activeTerm.faq.q} <strong>A:</strong> {activeTerm.faq.a}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: QUICK MATH SCRATCHPAD */}
        {hubTab === 'math' && (
          <div className="anim-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="tabs">
              <button
                type="button"
                className={`tab-btn ${mathMode === 'rule72' ? 'active' : ''}`}
                onClick={() => setMathMode('rule72')}
              >
                Rule of 72
              </button>
              <button
                type="button"
                className={`tab-btn ${mathMode === 'split' ? 'active' : ''}`}
                onClick={() => setMathMode('split')}
              >
                50 / 30 / 20
              </button>
              <button
                type="button"
                className={`tab-btn ${mathMode === 'si' ? 'active' : ''}`}
                onClick={() => setMathMode('si')}
              >
                Simple Interest
              </button>
            </div>

            {mathMode === 'rule72' && (
              <div className="explain-box">
                <p style={{ fontSize: '0.85rem', marginBottom: 10 }}>
                  Find roughly how many <strong>years</strong> it takes to <strong>double your money</strong> at any yearly interest rate:
                </p>
                <div className="field">
                  <div className="field-row">
                    <label className="field-label" htmlFor="gm-rate72">Yearly Interest / Return Rate</label>
                    <strong className="tabular" style={{ color: 'var(--teal)' }}>{rate72}%</strong>
                  </div>
                  <input
                    id="gm-rate72"
                    type="range"
                    className="slider"
                    min="2"
                    max="24"
                    step="0.5"
                    style={{ '--pct': `${((rate72 - 2) / 22) * 100}%` }}
                    value={rate72}
                    onChange={(e) => setRate72(Number(e.target.value))}
                  />
                </div>
                <div className="guide-math-result">
                  <span>72 ÷ {rate72}% ≈</span>
                  <strong>{doubleYears} years</strong>
                  <span>to double</span>
                </div>
              </div>
            )}

            {mathMode === 'split' && (
              <div className="explain-box">
                <div className="field">
                  <label className="field-label" htmlFor="gm-split-inc">Monthly Income (₹)</label>
                  <input
                    id="gm-split-inc"
                    type="number"
                    min="1000"
                    step="500"
                    className="text-input tabular"
                    value={splitIncome}
                    onChange={(e) => setSplitIncome(Math.max(0, Number(e.target.value) || 0))}
                  />
                </div>
                <div className="grid-3" style={{ gap: 10 }}>
                  <div className="card" style={{ padding: 12, textAlign: 'center', background: 'var(--surface)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>50% Needs</div>
                    <strong className="tabular" style={{ color: 'var(--sky)' }}>{formatINR(splitIncome * 0.5)}</strong>
                  </div>
                  <div className="card" style={{ padding: 12, textAlign: 'center', background: 'var(--surface)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>30% Wants</div>
                    <strong className="tabular" style={{ color: 'var(--amber)' }}>{formatINR(splitIncome * 0.3)}</strong>
                  </div>
                  <div className="card" style={{ padding: 12, textAlign: 'center', background: 'var(--surface)' }}>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>20% Savings</div>
                    <strong className="tabular" style={{ color: 'var(--green)' }}>{formatINR(splitIncome * 0.2)}</strong>
                  </div>
                </div>
              </div>
            )}

            {mathMode === 'si' && (
              <div className="explain-box">
                <div className="grid-3" style={{ gap: 10, marginBottom: 12 }}>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="gm-si-p">Amount (₹)</label>
                    <input
                      id="gm-si-p"
                      type="number"
                      className="text-input tabular"
                      value={siPrincipal}
                      onChange={(e) => setSiPrincipal(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="gm-si-r">Rate (%/yr)</label>
                    <input
                      id="gm-si-r"
                      type="number"
                      className="text-input tabular"
                      value={siRate}
                      onChange={(e) => setSiRate(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="gm-si-t">Years</label>
                    <input
                      id="gm-si-t"
                      type="number"
                      className="text-input tabular"
                      value={siYears}
                      onChange={(e) => setSiYears(Math.max(0, Number(e.target.value) || 0))}
                    />
                  </div>
                </div>
                <div className="guide-math-result">
                  <span>Interest: <strong>{formatINR(siEarned)}</strong></span>
                  <span>•</span>
                  <span>Total: <strong style={{ color: 'var(--green)' }}>{formatINR(siPrincipal + siEarned)}</strong></span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: QUICK NAVIGATION & KEYBOARD SHORTCUTS */}
        {hubTab === 'nav' && (
          <div className="anim-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem' }}>
              <strong>Labs Explored: {visitedCount} / {QUICK_NAV_ITEMS.length}</strong>
              <span className="badge badge-green">
                {Math.round((visitedCount / QUICK_NAV_ITEMS.length) * 100)}% Complete
              </span>
            </div>
            <div className="progress-track" style={{ height: 7 }}>
              <div
                className="progress-fill"
                style={{ width: `${Math.round((visitedCount / QUICK_NAV_ITEMS.length) * 100)}%` }}
              />
            </div>

            <div className="guide-quicknav-grid">
              {QUICK_NAV_ITEMS.map((item) => {
                const ItemIcon = item.icon;
                const visited = (state.visitedModules || []).includes(item.id);
                const isActive = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`guide-quicknav-item ${isActive ? 'active' : ''}`}
                    onClick={() => { navigate(item.id); onClose(); }}
                  >
                    <ItemIcon size={15} color={isActive ? '#fff' : 'var(--teal)'} />
                    <span style={{ flex: 1, textAlign: 'left', fontSize: '0.8rem', fontWeight: 700 }}>
                      {item.label}
                    </span>
                    {visited && <CheckCircle2 size={14} color={isActive ? '#86efac' : 'var(--green)'} />}
                  </button>
                );
              })}
            </div>

            <div className="guide-shortcut-row">
              <span><kbd>Ctrl</kbd> + <kbd>K</kbd> Guide Me</span>
              <span><kbd>Alt</kbd> + <kbd>A</kbd> PocketSaathi AI</span>
              <span><kbd>Alt</kbd> + <kbd>T</kbd> Theme</span>
              <span><kbd>←</kbd> <kbd>→</kbd> Tour Steps</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
