import React, { useState, useMemo, useEffect } from 'react';
import {
  GraduationCap,
  Search,
  CheckCircle2,
  XCircle,
  Layers,
  ArrowRight,
  ArrowLeft,
  Volume2,
  VolumeX,
  Compass,
  PiggyBank,
  Landmark,
  Target,
  Wallet,
  ShieldCheck,
  Gamepad2,
} from 'lucide-react';
import { QUIZ_TOPICS } from '../data/learningContent.js';
import { ROADMAP_95, ROADMAP_CATEGORIES } from '../data/roadmap95.js';
import { useApp } from '../context/AppContext.jsx';
import { speakText, stopSpeaking, isSpeechSupported } from '../services/voiceHelper.js';
import { PocketSaathiLogo } from '../components/BrandLogo.jsx';

const EASY_GUIDES = [
  {
    id: 'g-budget',
    route: 'savings',
    icon: PiggyBank,
    color: 'var(--green)',
    title: 'Step 1: Plan Your Monthly Money',
    simpleDesc: 'Move sliders to match your income & expenses. See how much you can save every month.',
    tip: 'Rule of thumb: try to save at least ₹20 out of every ₹100 you earn.',
  },
  {
    id: 'g-expenses',
    route: 'expenses',
    icon: Wallet,
    color: 'var(--teal)',
    title: 'Step 2: Write Down Daily Spending',
    simpleDesc: 'Add your tea, travel, food, or bill expenses daily. See a simple pie chart of where money goes.',
    tip: 'Export your list anytime as a CSV report to share with family.',
  },
  {
    id: 'g-goals',
    route: 'goals',
    icon: Target,
    color: 'var(--amber)',
    title: 'Step 3: Set a Savings Goal',
    simpleDesc: 'Pick something important (college fees, bike, emergency fund) and tap +₹1,000 when you save.',
    tip: 'We automatically show which month you will reach your goal!',
  },
  {
    id: 'g-loans',
    route: 'loans',
    icon: Landmark,
    color: 'var(--sky)',
    title: 'Step 4: Check Before Taking a Loan',
    simpleDesc: 'Before borrowing, drag the amount & interest sliders to see your exact monthly EMI.',
    tip: 'A slightly lower interest rate saves thousands of rupees over the years.',
  },
  {
    id: 'g-safety',
    route: 'safety',
    icon: ShieldCheck,
    color: 'var(--coral)',
    title: 'Step 5: Stay Safe From Phone Scams',
    simpleDesc: 'Practice spotting fake SMS, OTP traps, and UPI QR scams with zero risk.',
    tip: 'Remember: Nobody ever needs your PIN or OTP to SEND you money!',
  },
  {
    id: 'g-sim',
    route: 'simulator',
    icon: Gamepad2,
    color: 'var(--teal)',
    title: 'Step 6: Practice With Play Money',
    simpleDesc: 'Play real-life money scenarios with virtual rupees before using real money.',
    tip: 'Safe practice builds confidence for students and first-time bank users.',
  },
];

const PAGE_SIZE = 12;

export function LearningCenter() {
  const { state, recordQuizScore, navigate } = useApp();

  // Primary view tab so ALL 95 features are NOT crammed onto one page!
  const [activeTab, setActiveTab] = useState('quizzes'); // 'quizzes' | 'guide' | 'explorer'

  // Quiz state
  const [topicId, setTopicId] = useState(QUIZ_TOPICS[0].id);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);

  // Explorer state (category-first, paginated)
  const [selectedCat, setSelectedCat] = useState(null); // null = show 10 category cards
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => () => stopSpeaking(), []);

  const topic = QUIZ_TOPICS.find((t) => t.id === topicId) || QUIZ_TOPICS[0];
  const question = topic.questions[qIndex];

  const handleSpeak = (id, text) => {
    if (speakingId === id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    setSpeakingId(id);
    speakText(text, state.lang, () => setSpeakingId(null));
  };

  const switchTopic = (id) => {
    stopSpeaking();
    setSpeakingId(null);
    setTopicId(id);
    setQIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setShowConfetti(false);
  };

  const answer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === question.correct) {
      setScore((s) => s + 1);
    }
  };

  const nextQuestion = () => {
    stopSpeaking();
    setSpeakingId(null);
    if (qIndex + 1 >= topic.questions.length) {
      setFinished(true);
      recordQuizScore(topic.id, score, topic.questions.length);
      if (score >= Math.ceil(topic.questions.length * 0.6)) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2600);
      }
    } else {
      setQIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const categorySummaries = useMemo(() => {
    return ROADMAP_CATEGORIES.map((cat) => {
      const items = ROADMAP_95.filter((m) => m.cat === cat.id);
      const live = items.filter((m) => m.status === 'live').length;
      return { ...cat, total: items.length, live };
    });
  }, []);

  const filteredModules = useMemo(() => {
    return ROADMAP_95.filter((m) => {
      const matchSearch =
        !searchQuery.trim() || m.title.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = !selectedCat || m.cat === selectedCat;
      const matchStatus = statusFilter === 'all' || m.status === statusFilter;
      return matchSearch && matchCat && matchStatus;
    });
  }, [searchQuery, selectedCat, statusFilter]);

  const isBrowsingCategories = !selectedCat && !searchQuery.trim() && statusFilter === 'all';
  const totalPages = Math.max(1, Math.ceil(filteredModules.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleModules = filteredModules.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const liveCount = ROADMAP_95.filter((m) => m.status === 'live').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Clean Top View Switcher — Separates Quizzes, Beginner Guide, and 95-Module Explorer */}
      <section className="card anim-fade-up" style={{ padding: 14 }}>
        <div className="learning-tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'quizzes'}
            className={`learning-tab ${activeTab === 'quizzes' ? 'active' : ''}`}
            onClick={() => setActiveTab('quizzes')}
          >
            <GraduationCap size={17} />
            <span>Topic Quizzes</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'guide'}
            className={`learning-tab ${activeTab === 'guide' ? 'active' : ''}`}
            onClick={() => setActiveTab('guide')}
          >
            <Compass size={17} />
            <span>Easy Step-by-Step Guide</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'explorer'}
            className={`learning-tab ${activeTab === 'explorer' ? 'active' : ''}`}
            onClick={() => setActiveTab('explorer')}
          >
            <Layers size={17} />
            <span>95-Module Explorer</span>
          </button>
        </div>
      </section>

      {/* TAB 1: INTERACTIVE QUIZZES */}
      {activeTab === 'quizzes' && (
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
              <h2 className="card-title">
                <GraduationCap size={20} color="var(--teal)" /> Financial Knowledge Quizzes
              </h2>
              <p className="card-subtitle">
                Earn +20 XP per correct answer &amp; unlock smart recommendations on your Dashboard.
              </p>
            </div>
            <span className="badge badge-green">Total XP: {state.xp}</span>
          </div>

          <div className="tabs" style={{ marginBottom: 16 }}>
            {QUIZ_TOPICS.map((tp) => {
              const saved = state.quizScores[tp.id];
              return (
                <button
                  key={tp.id}
                  type="button"
                  className={`tab-btn ${topicId === tp.id ? 'active' : ''}`}
                  onClick={() => switchTopic(tp.id)}
                >
                  {tp.title} {saved ? `(${saved.score}/${saved.total})` : ''}
                </button>
              );
            })}
          </div>

          {finished ? (
            <div className="explain-box anim-pop" style={{ textAlign: 'center', padding: 26 }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
                <PocketSaathiLogo size={36} inline />
              </div>
              <h3 style={{ fontSize: '1.35rem', fontWeight: 800, marginBottom: 6 }}>
                {topic.title}: {score} / {topic.questions.length}
              </h3>
              <p style={{ marginBottom: 16 }}>
                {score === topic.questions.length
                  ? 'Perfect score! You mastered these fundamentals.'
                  : 'Nice progress! Visit the matching lab to experiment hands-on and try again.'}
              </p>
              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => switchTopic(topic.id)}>
                  Retry Quiz
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => navigate(topic.route)}>
                  Open {topic.route} Lab <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div key={`${topicId}-${qIndex}`} className="anim-fade-up" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: 'var(--text-muted)', flexWrap: 'wrap', gap: 8 }}>
                <span>Question {qIndex + 1} of {topic.questions.length}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {isSpeechSupported() && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleSpeak('quiz-q', `${question.q}. ${question.options.join('. ')}`)}
                    >
                      {speakingId === 'quiz-q' ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      <span>{speakingId === 'quiz-q' ? 'Stop' : 'Listen'}</span>
                    </button>
                  )}
                  <span>Current Score: {score}</span>
                </div>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${((qIndex + 1) / topic.questions.length) * 100}%` }} />
              </div>
              <h3 style={{ fontSize: '1.12rem', fontWeight: 800, marginTop: 4 }}>{question.q}</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {question.options.map((opt, idx) => {
                  let cls = 'quiz-option';
                  if (selected !== null) {
                    if (idx === question.correct) cls += ' correct anim-pop';
                    else if (idx === selected) cls += ' wrong';
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      className={cls}
                      disabled={selected !== null}
                      onClick={() => answer(idx)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="explain-box anim-fade-up">
                  <div className="explain-title">
                    {selected === question.correct ? (
                      <>
                        <CheckCircle2 size={16} color="var(--green)" /> Correct!
                      </>
                    ) : (
                      <>
                        <XCircle size={16} color="var(--coral)" /> Not quite!
                      </>
                    )}
                  </div>
                  <p style={{ marginBottom: 10 }}>{question.explanation}</p>
                  <button type="button" className="btn btn-navy btn-sm" onClick={nextQuestion}>
                    {qIndex + 1 >= topic.questions.length ? 'Finish & Save Score' : 'Next Question →'}
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: EASY STEP-BY-STEP GUIDE FOR STUDENTS & RURAL LEARNERS */}
      {activeTab === 'guide' && (
        <section className="card anim-fade-up">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Compass size={20} color="var(--teal)" /> Easy Step-by-Step Guide
              </h2>
              <p className="card-subtitle">
                New to money apps? Follow these 6 simple steps — tap Listen to hear each card read aloud!
              </p>
            </div>
            <span className="badge badge-teal">Beginner Friendly</span>
          </div>

          <div className="grid-2">
            {EASY_GUIDES.map((guide, idx) => {
              const Icon = guide.icon;
              const isReading = speakingId === guide.id;
              return (
                <div
                  key={guide.id}
                  className="guide-step-card anim-fade-up"
                  style={{ animationDelay: `${idx * 60}ms` }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="guide-step-icon" style={{ color: guide.color }}>
                      <Icon size={22} />
                    </div>
                    <strong style={{ fontSize: '1rem' }}>{guide.title}</strong>
                  </div>

                  <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                    {guide.simpleDesc}
                  </p>

                  <div className="explain-box" style={{ padding: '10px 12px', fontSize: '0.81rem' }}>
                    <strong>Tip:</strong> {guide.tip}
                  </div>

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => navigate(guide.route)}
                    >
                      Try This Now <ArrowRight size={14} />
                    </button>
                    {isSpeechSupported() && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleSpeak(guide.id, `${guide.title}. ${guide.simpleDesc} ${guide.tip}`)}
                      >
                        {isReading ? <VolumeX size={14} /> : <Volume2 size={14} />}
                        <span>{isReading ? 'Stop' : 'Listen'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 3: 95-MODULE EXPLORER (GROUPED BY CATEGORY — NEVER ALL 95 AT ONCE!) */}
      {activeTab === 'explorer' && (
        <section className="card anim-fade-up">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Layers size={20} color="var(--teal)" /> All 95 Planned PocketSaathi Modules
              </h2>
              <p className="card-subtitle">
                Browse one category at a time so everything stays clean and easy to explore ({liveCount} / 95 Live).
              </p>
            </div>
            <span className="badge badge-teal">
              {isBrowsingCategories ? '10 Categories' : `Showing ${filteredModules.length} of 95`}
            </span>
          </div>

          {/* Search & Stage Filter */}
          <div className="grid-2" style={{ marginBottom: 18 }}>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: 12, top: 12, color: 'var(--text-muted)' }} />
              <input
                type="text"
                className="text-input"
                style={{ paddingLeft: 36 }}
                placeholder="Search any of 95 modules..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <select
              className="select-input"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="all">All Stages</option>
              <option value="live">Live Now (Stage 1)</option>
              <option value="stage2">Planned — Stage 2</option>
              <option value="stage3">Planned — Stage 3</option>
            </select>
          </div>

          {isBrowsingCategories ? (
            <>
              <p style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 12 }}>
                Pick a Category to Explore
              </p>
              <div className="category-grid">
                {categorySummaries.map((cat, idx) => (
                  <button
                    key={cat.id}
                    type="button"
                    className="category-card anim-fade-up"
                    style={{ animationDelay: `${idx * 35}ms` }}
                    onClick={() => {
                      setSelectedCat(cat.id);
                      setPage(1);
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span className="badge badge-teal">{cat.live} / {cat.total} Live</span>
                      <ArrowRight size={16} color="var(--teal)" />
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.94rem', textAlign: 'left', color: 'var(--text)' }}>
                      {cat.name}
                    </div>
                    <div className="progress-track" style={{ height: 6 }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${Math.round((cat.live / cat.total) * 100)}%` }}
                      />
                    </div>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="anim-fade-up">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setSelectedCat(null);
                    setSearchQuery('');
                    setStatusFilter('all');
                    setPage(1);
                  }}
                >
                  <ArrowLeft size={14} /> Back to Categories
                </button>
                {selectedCat && (
                  <strong style={{ fontSize: '0.95rem' }}>
                    {ROADMAP_CATEGORIES.find((c) => c.id === selectedCat)?.name}
                  </strong>
                )}
              </div>

              <div className="module-pill-grid">
                {visibleModules.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`module-item ${m.status === 'live' ? 'live' : ''}`}
                    onClick={() => navigate(m.route)}
                    title={`Open ${m.route} module`}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>#{m.id}</span>
                      <span
                        className={`badge badge-${
                          m.status === 'live' ? 'green' : m.status === 'stage2' ? 'sky' : 'navy'
                        }`}
                      >
                        {m.status === 'live' ? 'Live Now' : m.status === 'stage2' ? 'Stage 2' : 'Stage 3'}
                      </span>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.86rem' }}>{m.title}</div>
                  </button>
                ))}
              </div>

              {totalPages > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 18 }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Prev
                  </button>
                  <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>
                    Page {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
