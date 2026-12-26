import React, { useState, useMemo } from 'react';
import {
  ArrowRight,
  PiggyBank,
  Landmark,
  TrendingUp,
  Flame,
  ShieldCheck,
  Gamepad2,
  Award,
  Layers,
  Globe,
  Target,
  Wallet,
  Lightbulb,
  CheckCircle2,
  Mail,
  Trophy,
  Rocket,
  Compass,
  GraduationCap,
  Volume2,
  VolumeX,
  Printer,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import { calculateInvestment, formatINR, formatCompactINR } from '../utils/financeMath.js';
import { SliderField, ChartTooltip } from '../components/SharedUI.jsx';
import { QUIZ_TOPICS } from '../data/learningContent.js';
import { ROADMAP_95 } from '../data/roadmap95.js';
import { DAILY_TIPS, ACHIEVEMENTS } from '../data/dailyTips.js';
import { speakText, stopSpeaking, isSpeechSupported } from '../services/voiceHelper.js';
import {
  AnimatedCounter,
  SmartCoachBanner,
  FinancialHealthRing,
} from '../components/InteractiveFX.jsx';
import { PocketSaathiLogo } from '../components/BrandLogo.jsx';

const BADGE_ICONS = {
  Rocket,
  Compass,
  Target,
  Wallet,
  GraduationCap,
  ShieldCheck,
  Lightbulb,
  Trophy,
};

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function HomeDashboard() {
  const { state, isNewSignup, t, navigate, openAIWithPrompt, markTipRead } = useApp();
  const [quickIncome, setQuickIncome] = useState(30000);
  const [quickSavePct, setQuickSavePct] = useState(20);
  const [tipIndex, setTipIndex] = useState(() => new Date().getDate() % DAILY_TIPS.length);
  const [speakingTip, setSpeakingTip] = useState(false);

  const toggleSpeakTip = (text) => {
    if (speakingTip) {
      stopSpeaking();
      setSpeakingTip(false);
    } else {
      setSpeakingTip(true);
      speakText(text, state.lang, () => setSpeakingTip(false));
    }
  };

  const quickMonthlySave = Math.round((quickIncome * quickSavePct) / 100);
  const quickProjection = useMemo(
    () =>
      calculateInvestment({
        initialAmount: 0,
        monthlySIP: quickMonthlySave,
        annualReturn: 10,
        years: 10,
      }),
    [quickMonthlySave]
  );

  // Smart recommendations based on actual quiz performance
  const recommendations = useMemo(() => {
    const items = [];
    for (const topic of QUIZ_TOPICS) {
      const record = state.quizScores[topic.id];
      if (!record) {
        items.push({
          title: `Take "${topic.title}" Quiz`,
          desc: 'Unlock personalized tips and earn XP.',
          route: 'learning',
          badge: 'New',
          variant: 'teal',
        });
      } else if (record.score / record.total < 0.8) {
        items.push({
          title: `Strengthen ${topic.title}`,
          desc: `You scored ${record.score}/${record.total}. Practice in this interactive lab.`,
          route: topic.route,
          badge: 'Recommended',
          variant: 'amber',
        });
      }
    }
    return items.slice(0, 3);
  }, [state.quizScores]);

  const liveCount = ROADMAP_95.filter((m) => m.status === 'live').length;
  const { loan, budget, investment, inflation } = state.snapshots;

  const userName = state.profile.name || 'Learner';
  const greetingPrefix = getGreetingPrefix();
  const streakCount = state.streak?.count || 1;
  const currentLevel = Math.floor(state.xp / 100) + 1;
  const currentTip = DAILY_TIPS[tipIndex];
  const tipAlreadyRead = (state.tipsRead || []).includes(currentTip.id);

  const unlockedCount = useMemo(
    () => ACHIEVEMENTS.filter((a) => a.check(state)).length,
    [state]
  );

  const goals = state.goals || [];
  const totalGoalSaved = goals.reduce((acc, g) => acc + (Number(g.savedAmount) || 0), 0);
  const expenseBalance = (state.expenses || []).reduce(
    (acc, e) => acc + (e.type === 'income' ? Number(e.amount) || 0 : -(Number(e.amount) || 0)),
    0
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Personalized Post-Login Welcome Banner */}
      <section className="welcome-strip" aria-label="Welcome Message">
        <div className="welcome-strip-main">
          <div className="welcome-avatar-lg">
            {userName
              .split(' ')
              .filter(Boolean)
              .map((p) => p[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div>
            <div className="welcome-title">
              {isNewSignup
                ? `Welcome to PocketSaathi 2.0, ${userName}!`
                : `${greetingPrefix}, ${userName}! Welcome back.`}
            </div>
            <div className="welcome-sub">
              <span>{state.profile.persona}</span>
              {state.profile.email && (
                <>
                  <span>•</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <Mail size={13} /> {state.profile.email}
                  </span>
                </>
              )}
              <span>•</span>
              <span>Ready to build your financial confidence today?</span>
            </div>
          </div>
        </div>

        <div className="welcome-pills">
          <span className="badge badge-amber">
            <Flame size={13} /> {streakCount} Day Streak
          </span>
          <span className="badge badge-teal">
            <Trophy size={13} /> Level {currentLevel} • {state.xp} XP
          </span>
          <span className="badge badge-green">
            <Award size={13} /> {unlockedCount}/{ACHIEVEMENTS.length} Badges
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-sm no-print"
            onClick={() => window.print()}
            title="Save or print your personal learning summary"
          >
            <Printer size={14} /> <span>Download Report</span>
          </button>
        </div>
      </section>

      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-eyebrow">
          <PocketSaathiLogo size={20} inline /> {t.hero.eyebrow}
        </div>
        <h1 className="hero-title">{t.hero.title}</h1>
        <p className="hero-desc">{t.hero.desc}</p>
        <div className="hero-flow">
          {t.hero.flow.map((step, i) => (
            <React.Fragment key={step}>
              <span className="flow-step">{step}</span>
              {i < t.hero.flow.length - 1 && (
                <ArrowRight size={14} style={{ opacity: 0.7 }} />
              )}
            </React.Fragment>
          ))}
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-hero-light" onClick={() => navigate('loans')}>
            <Landmark size={16} /> {t.hero.ctaPrimary}
          </button>
          <button type="button" className="btn btn-hero-ghost" onClick={() => navigate('simulator')}>
            <Gamepad2 size={16} /> {t.hero.ctaSecondary}
          </button>
          <button
            type="button"
            className="btn btn-hero-ghost"
            onClick={() => openAIWithPrompt('Explain my loan and my budget in simple words')}
          >
            <PocketSaathiLogo size={18} inline /> Ask {t.ai.name}
          </button>
        </div>
      </section>

      {/* Real-Time Dynamic Coaching Nudge (reacts to user inputs) */}
      <SmartCoachBanner state={state} navigate={navigate} openAIWithPrompt={openAIWithPrompt} />

      {/* Live Financial Readiness Ring */}
      <FinancialHealthRing state={state} navigate={navigate} />

      {/* Live Synced Snapshots from User's Calculators */}
      <section className="grid-4">
        <button
          type="button"
          className="stat-card accent-green"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => navigate('savings')}
        >
          <span className="stat-label">
            <span>Monthly Savings</span>
            <PiggyBank size={15} color="var(--green)" />
          </span>
          <span className="stat-value">
            <AnimatedCounter value={budget.monthlySavings} formatter={formatINR} />
          </span>
          <span className="stat-hint">{budget.savingsRate.toFixed(1)}% of {formatCompactINR(budget.income)}</span>
        </button>

        <button
          type="button"
          className="stat-card accent-teal"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => navigate('loans')}
        >
          <span className="stat-label">
            <span>Active Loan EMI</span>
            <Landmark size={15} color="var(--teal)" />
          </span>
          <span className="stat-value">
            <AnimatedCounter value={loan.emi} formatter={formatINR} />
          </span>
          <span className="stat-hint">{formatCompactINR(loan.principal)} @ {loan.rate}% • {loan.years}y</span>
        </button>

        <button
          type="button"
          className="stat-card accent-navy"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => navigate('investments')}
        >
          <span className="stat-label">
            <span>SIP Projection (Est.)</span>
            <TrendingUp size={15} color="var(--sky)" />
          </span>
          <span className="stat-value">
            <AnimatedCounter value={investment.estimatedValue} formatter={formatCompactINR} />
          </span>
          <span className="stat-hint">{formatINR(investment.monthlySIP)}/mo • {investment.years} yrs</span>
        </button>

        <button
          type="button"
          className="stat-card accent-amber"
          style={{ textAlign: 'left', cursor: 'pointer' }}
          onClick={() => navigate('inflation')}
        >
          <span className="stat-label">
            <span>Inflation Watch</span>
            <Flame size={15} color="var(--amber)" />
          </span>
          <span className="stat-value">
            <AnimatedCounter value={inflation.futurePrice} formatter={formatINR} />
          </span>
          <span className="stat-hint">Today&apos;s {formatCompactINR(inflation.currentPrice)} in {inflation.years}y</span>
        </button>
      </section>

      {/* New Features Quick Access + Daily Money Tip */}
      <section className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Lightbulb size={18} color="var(--amber)" /> Daily Money Tip
              </h2>
              <p className="card-subtitle">Short practical wisdom — read &amp; earn XP.</p>
            </div>
            <span className="badge badge-amber">{currentTip.category}</span>
          </div>

          <div className="explain-box" style={{ marginBottom: 14 }}>
            <div className="explain-title">{currentTip.title}</div>
            {currentTip.body}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <button
              type="button"
              className={`btn btn-sm ${tipAlreadyRead ? 'btn-ghost' : 'btn-primary'}`}
              onClick={() => markTipRead(currentTip.id)}
              disabled={tipAlreadyRead}
            >
              <CheckCircle2 size={14} /> {tipAlreadyRead ? 'Tip Completed' : 'Mark as Read (+5 XP)'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                stopSpeaking();
                setSpeakingTip(false);
                setTipIndex((i) => (i + 1) % DAILY_TIPS.length);
              }}
            >
              Next Tip <ArrowRight size={14} />
            </button>
            {isSpeechSupported() && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => toggleSpeakTip(`${currentTip.title}. ${currentTip.body}`)}
              >
                {speakingTip ? <VolumeX size={14} /> : <Volume2 size={14} />}
                <span>{speakingTip ? 'Stop' : 'Listen'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <PocketSaathiLogo size={22} inline /> Personal Finance Toolkit
              </h2>
              <p className="card-subtitle">Private tools synced directly to {userName}&apos;s account.</p>
            </div>
            <span className="badge badge-green">New</span>
          </div>

          <div className="grid-2" style={{ gap: 12 }}>
            <button
              type="button"
              className="module-item live"
              onClick={() => navigate('goals')}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Target size={18} color="var(--teal)" />
                <span className="badge badge-teal">{goals.length} Goals</span>
              </div>
              <strong style={{ fontSize: '0.95rem' }}>Goals Planner</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {formatCompactINR(totalGoalSaved)} saved toward targets.
              </span>
            </button>

            <button
              type="button"
              className="module-item live"
              onClick={() => navigate('expenses')}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <Wallet size={18} color="var(--green)" />
                <span className="badge badge-green">{(state.expenses || []).length} Logs</span>
              </div>
              <strong style={{ fontSize: '0.95rem' }}>Expense Tracker</strong>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                Net balance: {formatINR(expenseBalance)}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Signature Quick Money Sandbox */}
      <section className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <PocketSaathiLogo size={22} inline /> 10-Second Money Experiment
              </h2>
              <p className="card-subtitle">
                Drag both sliders to feel how small savings habits grow over 10 years.
              </p>
            </div>
            <span className="badge badge-amber">Hypothetical 10%/yr</span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginBottom: 14, alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>Quick Presets:</span>
            {[
              { label: 'Student', income: 8000, pct: 20 },
              { label: 'Rural / Farmer', income: 18000, pct: 15 },
              { label: 'Daily Earner', income: 15000, pct: 10 },
              { label: 'Salaried Family', income: 45000, pct: 25 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                className={`tab-btn ${quickIncome === p.income && quickSavePct === p.pct ? 'active' : ''}`}
                style={{ padding: '4px 10px', fontSize: '0.76rem' }}
                onClick={() => {
                  setQuickIncome(p.income);
                  setQuickSavePct(p.pct);
                }}
              >
                {p.label}
              </button>
            ))}
          </div>

          <SliderField
            label="Your Monthly Income"
            value={quickIncome}
            min={5000}
            max={150000}
            step={1000}
            prefix="₹"
            onChange={setQuickIncome}
            formatMin="₹5k"
            formatMax="₹1.5L"
          />
          <SliderField
            label="Portion You Save Each Month"
            value={quickSavePct}
            min={5}
            max={50}
            step={1}
            suffix="%"
            termKey="budget503020"
            onChange={setQuickSavePct}
          />

          <div className="explain-box" style={{ marginTop: 8 }}>
            <div className="explain-title">Live Result</div>
            Saving <strong>{quickSavePct}%</strong> means setting aside{' '}
            <strong>{formatINR(quickMonthlySave)}/month</strong>. Over 10 years, you put in{' '}
            <strong>{formatINR(quickProjection.totalInvested)}</strong> — and at an illustrative 10%
            annual return, it could grow to{' '}
            <strong>{formatINR(quickProjection.estimatedValue)}</strong> (not guaranteed).
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">10-Year Habit Growth Curve</h2>
              <p className="card-subtitle">Money you saved vs. hypothetical compounded wealth</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('investments')}>
              Full Studio <ArrowRight size={14} />
            </button>
          </div>
          <div className="chart-box-sm">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={quickProjection.yearlyData}>
                <defs>
                  <linearGradient id="homeWealth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.38} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="year" stroke="var(--text-muted)" fontSize={12} />
                <YAxis tickFormatter={formatCompactINR} stroke="var(--text-muted)" fontSize={11} width={62} />
                <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                <Area
                  type="monotone"
                  dataKey="compoundValue"
                  name="Est. Value (10%)"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  fill="url(#homeWealth)"
                />
                <Area
                  type="monotone"
                  dataKey="invested"
                  name="Your Deposits"
                  stroke="#0B2545"
                  strokeWidth={2}
                  fillOpacity={0.06}
                  fill="#0B2545"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Achievement Badges */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Trophy size={18} color="var(--amber)" /> {userName}&apos;s Achievement Badges
            </h2>
            <p className="card-subtitle">Explore labs, log goals &amp; expenses, and take quizzes to unlock badges.</p>
          </div>
          <span className="badge badge-teal">
            {unlockedCount} / {ACHIEVEMENTS.length} Unlocked
          </span>
        </div>

        <div className="badge-grid">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = ach.check(state);
            const Icon = BADGE_ICONS[ach.icon] || Award;
            return (
              <div
                key={ach.id}
                className={`achievement-card ${unlocked ? 'unlocked' : 'locked'}`}
              >
                <div className="achievement-icon">
                  <Icon size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{ach.title}</div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>{ach.desc}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Personalized Learning + Staged Roadmap Status */}
      <section className="grid-2">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Award size={18} color="var(--green)" /> Smart Next Steps for {userName}
              </h2>
              <p className="card-subtitle">Adapted from your locally saved quizzes and labs.</p>
            </div>
            <span className="badge badge-green">{state.xp} XP</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recommendations.map((rec) => (
              <button
                key={rec.title}
                type="button"
                className="module-item live"
                onClick={() => navigate(rec.route)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{rec.title}</div>
                  <div style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>{rec.desc}</div>
                </div>
                <span className={`badge badge-${rec.variant}`}>{rec.badge}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Layers size={18} color="var(--teal)" /> Staged 95-Module Progress
              </h2>
              <p className="card-subtitle">Built in consistent, verified stages instead of rushed stubs.</p>
            </div>
            <span className="badge badge-teal">{liveCount} / 95 Live</span>
          </div>

          <div className="progress-track" style={{ marginBottom: 12 }}>
            <div className="progress-fill" style={{ width: `${Math.round((liveCount / 95) * 100)}%` }} />
          </div>

          <div className="grid-3" style={{ gap: 10, marginBottom: 14 }}>
            <div className="card" style={{ padding: 12, background: 'var(--green-soft)', border: 'none' }}>
              <strong style={{ color: 'var(--green)', fontSize: '1.15rem' }}>{liveCount}</strong>
              <div style={{ fontSize: '0.74rem' }}>Stage 1 Live Now</div>
            </div>
            <div className="card" style={{ padding: 12, background: 'var(--sky-soft)', border: 'none' }}>
              <strong style={{ color: 'var(--sky)', fontSize: '1.15rem' }}>
                {ROADMAP_95.filter((m) => m.status === 'stage2').length}
              </strong>
              <div style={{ fontSize: '0.74rem' }}>Stage 2 Planned</div>
            </div>
            <div className="card" style={{ padding: 12, background: 'var(--surface-muted)', border: 'none' }}>
              <strong style={{ fontSize: '1.15rem' }}>
                {ROADMAP_95.filter((m) => m.status === 'stage3').length}
              </strong>
              <div style={{ fontSize: '0.74rem' }}>Stage 3 Planned</div>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('learning')}>
              Browse All 95 Features <ArrowRight size={14} />
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('safety')}>
              <ShieldCheck size={14} /> Scam Center
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate('currency')}>
              <Globe size={14} /> Currency Lab
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
