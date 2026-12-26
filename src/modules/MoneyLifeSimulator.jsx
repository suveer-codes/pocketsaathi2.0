import React, { useState, useEffect, useMemo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import {
  Gamepad2,
  RotateCcw,
  Volume2,
  VolumeX,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Printer,
  GraduationCap,
  Briefcase,
  Home,
  Store,
  Landmark,
  HeartPulse,
  History,
} from 'lucide-react';
import { LIFE_SIM_PERSONAS } from '../data/learningContent.js';
import { getSimUI, getLocalizedPersona } from '../data/simulatorI18n.js';
import { formatINR, formatCompactINR } from '../utils/financeMath.js';
import { ChartTooltip } from '../components/SharedUI.jsx';
import { useApp } from '../context/AppContext.jsx';
import { speakText, stopSpeaking, isSpeechSupported } from '../services/voiceHelper.js';
import { PocketSaathiLogo } from '../components/BrandLogo.jsx';

const PERSONA_ICONS = {
  student: GraduationCap,
  professional: Briefcase,
  family: Home,
  business: Store,
  firsttimer: Landmark,
};

function formatDelta(val) {
  if (!val) return '₹0';
  return val > 0 ? `+${formatINR(val)}` : `-${formatINR(Math.abs(val))}`;
}

export function MoneyLifeSimulator() {
  const { state, addXP, showToast } = useApp();
  const lang = state.lang || 'en';
  const ui = getSimUI(lang);
  const userName = state.profile?.name || 'Learner';

  const localizedPersonas = useMemo(
    () => LIFE_SIM_PERSONAS.map((p) => getLocalizedPersona(p, lang)),
    [lang]
  );

  const [personaId, setPersonaId] = useState('student');
  const [stepIdx, setStepIdx] = useState(0);
  // Array of chosen decision snapshots so users can step Back, review history, and compare!
  const [decisions, setDecisions] = useState([]);
  // When user picks an option, pause to show the lesson card before moving forward!
  const [pendingLesson, setPendingLesson] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const persona = localizedPersonas.find((p) => p.id === personaId) || localizedPersonas[0];

  useEffect(() => () => stopSpeaking(), []);

  // Stop narration when switching language or story step
  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
  }, [lang, stepIdx, personaId]);

  // Compute live state cleanly from persona start + applied decisions
  const { cash, savings, debt, wisdom, history } = useMemo(() => {
    let c = persona.startBalance;
    let s = 0;
    let d = 0;
    let w = 50;
    const hist = [{ step: ui.startLabel, cash: c, savings: s, debt: d }];

    decisions.forEach((dec, idx) => {
      c += dec.cashDelta;
      s = Math.max(0, s + dec.savingsDelta);
      d = Math.max(0, d + dec.debtDelta);
      w = Math.min(100, Math.max(0, w + dec.wisdom));
      hist.push({
        step: ui.stepLabel(idx + 1),
        cash: c,
        savings: s,
        debt: d,
      });
    });

    return { cash: c, savings: s, debt: d, wisdom: w, history: hist };
  }, [persona, decisions, ui]);

  const startPersona = (pId) => {
    stopSpeaking();
    setSpeaking(false);
    setPersonaId(pId);
    setStepIdx(0);
    setDecisions([]);
    setPendingLesson(null);
    setShowConfetti(false);
  };

  const totalSteps = persona.events.length;
  const finished = stepIdx >= totalSteps && !pendingLesson;
  const currentEvent = !finished && stepIdx < totalSteps ? persona.events[stepIdx] : null;
  const alreadyAnsweredThisStep = decisions[stepIdx];

  const handleChoose = (opt, optIdx) => {
    // Allow re-choosing when user stepped back (replace from stepIdx forward)
    const rawOpt = LIFE_SIM_PERSONAS.find((p) => p.id === personaId).events[stepIdx].options[optIdx];
    const nextDecisions = [
      ...decisions.slice(0, stepIdx),
      {
        eventIdx: stepIdx,
        optIdx,
        cashDelta: rawOpt.cashDelta,
        savingsDelta: rawOpt.savingsDelta,
        debtDelta: rawOpt.debtDelta,
        wisdom: rawOpt.wisdom,
      },
    ];
    setDecisions(nextDecisions);
    setPendingLesson({
      optIdx,
      label: opt.label,
      lesson: opt.lesson,
      cashDelta: rawOpt.cashDelta,
      savingsDelta: rawOpt.savingsDelta,
      debtDelta: rawOpt.debtDelta,
      wisdom: rawOpt.wisdom,
      positive: rawOpt.wisdom >= 0,
    });
    if (rawOpt.wisdom > 0 && !alreadyAnsweredThisStep) {
      addXP(rawOpt.wisdom);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    setSpeaking(false);
    setPendingLesson(null);
    const next = stepIdx + 1;
    setStepIdx(next);
    if (next >= totalSteps) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2600);
      showToast(ui.completedToast(wisdom));
    }
  };

  const handlePrev = () => {
    stopSpeaking();
    setSpeaking(false);
    setPendingLesson(null);
    if (stepIdx > 0) setStepIdx(stepIdx - 1);
  };

  const handleSpeak = (text) => {
    if (speaking) {
      stopSpeaking();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    speakText(text, lang, () => setSpeaking(false));
  };

  // Financial health indicator
  const healthStatus = useMemo(() => {
    if (wisdom >= 75 && debt <= savings) return { label: ui.healthThriving, color: 'var(--green)', pct: Math.min(100, wisdom) };
    if (wisdom >= 55 && debt < persona.monthlyIncome * 2) return { label: ui.healthGrowing, color: 'var(--teal)', pct: wisdom };
    if (debt > savings * 2 || wisdom < 35) return { label: ui.healthRisk, color: 'var(--coral)', pct: Math.max(15, wisdom) };
    return { label: ui.healthCareful, color: 'var(--amber)', pct: wisdom };
  }, [wisdom, debt, savings, persona.monthlyIncome, ui]);

  const finalAdvice =
    wisdom >= 75 ? ui.adviceHigh : wisdom >= 50 ? ui.adviceMid : ui.adviceLow;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }} data-no-translate>
      {/* Friendly Sandbox Notice */}
      <div className="notice-box anim-fade-up">
        <Gamepad2 size={18} color="var(--teal-dark)" style={{ flexShrink: 0 }} />
        <div>
          <strong>{ui.sandboxTitle}</strong> {ui.sandboxDesc}
        </div>
      </div>

      {/* Step 1: Visual Interactive Character Picker */}
      <section className="card anim-fade-up">
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div>
            <h2 className="card-title">{ui.chooseRole}</h2>
            <p className="card-subtitle">{ui.chooseRoleSub}</p>
          </div>
          <span className="badge badge-teal">{ui.stepsCount(totalSteps)}</span>
        </div>

        <div className="sim-persona-grid">
          {localizedPersonas.map((p) => {
            const Icon = PERSONA_ICONS[p.id] || Gamepad2;
            const active = p.id === personaId;
            return (
              <button
                key={p.id}
                type="button"
                className={`sim-persona-card ${active ? 'active' : ''}`}
                onClick={() => startPersona(p.id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <div className="sim-persona-icon">
                    <Icon size={18} />
                  </div>
                  <span className={`badge badge-${active ? 'green' : 'teal'}`}>{p.badge}</span>
                </div>
                <strong style={{ fontSize: '0.94rem', textAlign: 'left' }}>{p.title}</strong>
                <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', textAlign: 'left' }}>
                  {ui.startingIncome}: {formatINR(p.startBalance)}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Live Status Cards + Health Bar */}
      <section className="grid-4 anim-fade-up">
        <div className={`stat-card ${cash >= 0 ? 'accent-navy' : 'accent-coral'}`}>
          <span className="stat-label">{ui.cashLabel}</span>
          <span className="stat-value tabular">{formatINR(cash)}</span>
          <span className="stat-hint">{persona.badge}</span>
        </div>
        <div className="stat-card accent-green">
          <span className="stat-label">{ui.savingsLabel}</span>
          <span className="stat-value tabular">{formatINR(savings)}</span>
          <span className="stat-hint">{ui.savingsHint}</span>
        </div>
        <div className="stat-card accent-amber">
          <span className="stat-label">{ui.debtLabel}</span>
          <span className="stat-value tabular">{formatINR(debt)}</span>
          <span className="stat-hint">{ui.debtHint}</span>
        </div>
        <div className="stat-card accent-teal">
          <span className="stat-label">
            <span>{ui.wisdomLabel}</span>
            <HeartPulse size={15} color={healthStatus.color} />
          </span>
          <span className="stat-value tabular">{wisdom} / 100</span>
          <span className="stat-hint" style={{ color: healthStatus.color, fontWeight: 700 }}>
            {healthStatus.label}
          </span>
        </div>
      </section>

      {/* Main Interactive Decision Stage + Live Chart */}
      <div className="grid-2">
        <section className="card anim-fade-up" style={{ position: 'relative', overflow: 'hidden' }}>
          {showConfetti && (
            <div className="confetti-burst" aria-hidden="true">
              {Array.from({ length: 18 }).map((_, i) => (
                <span
                  key={i}
                  className="confetti-piece"
                  style={{
                    left: `${5 + ((i * 5.2) % 90)}%`,
                    animationDelay: `${(i % 6) * 0.08}s`,
                    background: ['#0d9488', '#22c55e', '#f59e0b', '#0284c7', '#ec4899'][i % 5],
                  }}
                />
              ))}
            </div>
          )}

          <div className="card-header">
            <div>
              <h2 className="card-title">{persona.title}</h2>
              <p className="card-subtitle">{persona.desc}</p>
            </div>
            <button type="button" className="btn btn-ghost btn-sm no-print" onClick={() => startPersona(personaId)}>
              <RotateCcw size={14} /> {ui.restart}
            </button>
          </div>

          {/* Step Dots Progress */}
          <div className="sim-step-dots" aria-label="Simulation Progress">
            {persona.events.map((ev, i) => {
              const done = i < decisions.length;
              const current = i === stepIdx && !finished;
              return (
                <button
                  key={ev.title}
                  type="button"
                  className={`sim-dot ${current ? 'current' : done ? 'done' : ''}`}
                  onClick={() => {
                    if (i <= decisions.length) {
                      setPendingLesson(null);
                      setStepIdx(i);
                    }
                  }}
                  title={ev.title}
                >
                  {done && !current ? '✓' : i + 1}
                </button>
              );
            })}
          </div>

          <div className="progress-track" style={{ marginBottom: 14, height: 8 }}>
            <div
              className="progress-fill"
              style={{
                width: `${Math.round((Math.min(decisions.length, totalSteps) / totalSteps) * 100)}%`,
              }}
            />
          </div>

          {!finished && currentEvent ? (
            <div key={`${personaId}-${stepIdx}`} className="anim-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <span className="badge badge-teal">{ui.decisionOf(stepIdx + 1, totalSteps)}</span>
                {isSpeechSupported() && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm no-print"
                    onClick={() =>
                      handleSpeak(
                        `${currentEvent.title}. ${currentEvent.story}. ${currentEvent.options.map((o) => o.label).join('. ')}`
                      )
                    }
                  >
                    {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{speaking ? ui.stop : ui.listen}</span>
                  </button>
                )}
              </div>

              <div className="sim-guide-banner">
                <PocketSaathiLogo size={18} inline />
                <span>{ui.guideHint}</span>
              </div>

              <h3 style={{ fontSize: '1.16rem', fontWeight: 800 }}>{currentEvent.title}</h3>
              <p style={{ fontSize: '0.96rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                {currentEvent.story}
              </p>

              {/* Choice Buttons */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
                {currentEvent.options.map((opt, idx) => {
                  const isSelected = pendingLesson
                    ? pendingLesson.optIdx === idx
                    : alreadyAnsweredThisStep?.optIdx === idx;
                  const cls = `sim-option ${isSelected ? (opt.wisdom >= 0 ? 'picked-good' : 'picked-warn') : ''}`;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      className={cls}
                      onClick={() => handleChoose(opt, idx)}
                    >
                      <span className="sim-option-num">{String.fromCharCode(65 + idx)}</span>
                      <span style={{ flex: 1, textAlign: 'left' }}>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Paused Lesson Feedback Card with Impact Chips */}
              {pendingLesson && (
                <div
                  className="sim-lesson-box anim-pop"
                  style={{
                    background: pendingLesson.positive ? 'var(--green-soft)' : 'var(--amber-soft)',
                    borderColor: pendingLesson.positive ? 'var(--green-bright)' : 'var(--amber)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '0.95rem' }}>
                    {pendingLesson.positive ? (
                      <CheckCircle2 size={18} color="var(--green)" />
                    ) : (
                      <AlertTriangle size={18} color="var(--amber)" />
                    )}
                    <span>{pendingLesson.positive ? ui.smartMove : ui.learningMoment}</span>
                  </div>

                  <p style={{ fontSize: '0.89rem', lineHeight: 1.55, marginTop: 6 }}>
                    {pendingLesson.lesson}
                  </p>

                  <div className="sim-delta-row">
                    <span className={`badge badge-${pendingLesson.cashDelta >= 0 ? 'green' : 'coral'}`}>
                      {ui.cashChange}: {formatDelta(pendingLesson.cashDelta)}
                    </span>
                    <span className={`badge badge-${pendingLesson.savingsDelta >= 0 ? 'green' : 'coral'}`}>
                      {ui.savingsChange}: {formatDelta(pendingLesson.savingsDelta)}
                    </span>
                    {pendingLesson.debtDelta !== 0 && (
                      <span className={`badge badge-${pendingLesson.debtDelta < 0 ? 'green' : 'coral'}`}>
                        {ui.debtChange}: {formatDelta(pendingLesson.debtDelta)}
                      </span>
                    )}
                    <span className={`badge badge-${pendingLesson.wisdom >= 0 ? 'teal' : 'amber'}`}>
                      {ui.wisdomChange}: {pendingLesson.wisdom > 0 ? `+${pendingLesson.wisdom}` : pendingLesson.wisdom}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleNext}>
                      {stepIdx + 1 >= totalSteps ? ui.seeFinalResult : ui.nextDecision}
                      <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              )}

              {/* Step Back / Navigation Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }} className="no-print">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  disabled={stepIdx === 0}
                  onClick={handlePrev}
                >
                  <ArrowLeft size={14} /> {ui.prevStep}
                </button>
                {!pendingLesson && alreadyAnsweredThisStep && (
                  <button type="button" className="btn btn-navy btn-sm" onClick={handleNext}>
                    {stepIdx + 1 >= totalSteps ? ui.seeFinalResult : ui.nextDecision}
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="explain-box anim-pop" style={{ padding: 22 }}>
              <div className="explain-title" style={{ fontSize: '1.1rem' }}>
                <PocketSaathiLogo size={20} inline /> {ui.completeTitle}
              </div>
              <p style={{ fontSize: '0.96rem', fontWeight: 700, marginBottom: 8 }}>
                {ui.completeSub(userName, persona.title)}
              </p>
              <div className="sim-delta-row" style={{ marginBottom: 12 }}>
                <span className="badge badge-teal">{ui.cashLabel}: {formatINR(cash)}</span>
                <span className="badge badge-green">{ui.savingsLabel}: {formatINR(savings)}</span>
                <span className="badge badge-coral">{ui.debtLabel}: {formatINR(debt)}</span>
                <span className="badge badge-amber">{ui.wisdomLabel}: {wisdom}/100</span>
              </div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.55, marginBottom: 16 }}>
                {finalAdvice}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }} className="no-print">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => startPersona(personaId)}>
                  <RotateCcw size={14} /> {ui.tryDifferent}
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
                  <Printer size={14} /> {ui.downloadReport}
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Live Virtual Money Timeline */}
        <section className="card anim-fade-up">
          <h3 className="card-title" style={{ marginBottom: 4 }}>{ui.timelineTitle}</h3>
          <p className="card-subtitle" style={{ marginBottom: 12 }}>{ui.timelineSub}</p>
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="step" fontSize={12} stroke="var(--text-muted)" />
                <YAxis tickFormatter={formatCompactINR} fontSize={11} stroke="var(--text-muted)" width={64} />
                <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                <Legend />
                <Line type="monotone" dataKey="savings" name={ui.legendSavings} stroke="#16A34A" strokeWidth={2.6} />
                <Line type="monotone" dataKey="cash" name={ui.legendCash} stroke="#0D9488" strokeWidth={2.4} />
                <Line type="monotone" dataKey="debt" name={ui.legendDebt} stroke="#DC2626" strokeWidth={2.2} strokeDasharray="4 4" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Interactive Decision History Log */}
      <section className="card anim-fade-up">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <History size={18} color="var(--teal)" /> {ui.historyTitle}
            </h2>
            <p className="card-subtitle">{ui.historySub}</p>
          </div>
          <span className="badge badge-teal">{decisions.length} / {totalSteps}</span>
        </div>

        {decisions.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>{ui.noHistoryYet}</p>
        ) : (
          <div className="expense-list">
            {decisions.map((d, i) => {
              const ev = persona.events[d.eventIdx];
              const opt = ev?.options?.[d.optIdx];
              if (!ev || !opt) return null;
              return (
                <div key={`${personaId}-hist-${i}`} className="expense-row">
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <span className={`badge badge-${d.wisdom >= 0 ? 'green' : 'amber'}`}>
                        {ui.stepLabel(i + 1)}
                      </span>
                      <strong style={{ fontSize: '0.9rem' }}>{ev.title}</strong>
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      <strong>{ui.chosenPrefix}</strong> {opt.label}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {opt.lesson}
                    </div>
                  </div>
                  <span className={`badge badge-${d.wisdom >= 0 ? 'teal' : 'coral'}`}>
                    {ui.wisdomChange}: {d.wisdom > 0 ? `+${d.wisdom}` : d.wisdom}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
