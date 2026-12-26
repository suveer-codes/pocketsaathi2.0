import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  Send,
  Trash2,
  ArrowRight,
  ShieldAlert,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PocketSaathiLogo } from './BrandLogo.jsx';
import { useApp } from '../context/AppContext.jsx';
import { askPocketSaathiAI, checkBackendHealth } from '../services/aiService.js';
import { speakText, stopSpeaking, isSpeechSupported } from '../services/voiceHelper.js';

const CONTEXT_SUGGESTIONS = {
  home: ['Analyze my full plan', 'Explain my loan', 'Explain my budget', 'How to spot UPI scams?'],
  loans: ['Explain my loan', 'What is a good credit score?', 'How does EMI work?'],
  savings: ['Explain my budget', '50/30/20 rule example', 'Explain emergency fund'],
  investments: ['What is SIP?', 'Simple vs compound interest', 'Are mutual funds guaranteed?'],
  inflation: ['How does inflation affect savings?', 'Explain Repo Rate', 'Explain compounding'],
  tax: ['Old vs New tax regime', 'How does GST work?', 'How to pay electricity bill safely?'],
  banking: ['UPI vs NEFT vs RTGS vs IMPS', 'Zero balance BSBD account', 'How to spot UPI scams?'],
  currency: ['How do exchange rates work?', 'What is FX markup?'],
  goals: ['Help me reach my goals faster', 'How much should I save monthly?'],
  expenses: ['Review my daily expenses', 'How can I reduce spending?'],
  simulator: ['Give me a tip for this simulator', 'Why is emergency fund important?'],
  safety: ['How to spot UPI scams?', 'What is the 1930 helpline?', 'Fake loan app warning'],
};

const SPEECH_LOCALES = {
  en: 'en-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  hi: 'hi-IN',
};

export function AIAssistant() {
  const {
    t,
    state,
    activeRoute,
    navigate,
    aiOpen,
    setAiOpen,
    aiPrefill,
    setAiPrefill,
  } = useApp();

  const [messages, setMessages] = useState([
    { id: 'welcome', role: 'assistant', text: t.ai.welcome, source: 'local' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('local'); // 'local' | 'gemini'
  const [followUps, setFollowUps] = useState(CONTEXT_SUGGESTIONS.home);
  const [listening, setListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const endRef = useRef(null);
  const recognitionRef = useRef(null);

  const SpeechRec =
    typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);

  // Check if backend Gemini proxy is live whenever AI drawer opens
  useEffect(() => {
    if (!aiOpen) return;
    let active = true;
    checkBackendHealth().then((h) => {
      if (active && h?.geminiConfigured) setMode('gemini');
    });
    return () => {
      active = false;
    };
  }, [aiOpen]);

  // Update welcome text when language changes if only welcome message is present
  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ id: 'welcome', role: 'assistant', text: t.ai.welcome, source: 'local' }]
        : prev
    );
  }, [t.ai.welcome]);

  useEffect(() => {
    setFollowUps(CONTEXT_SUGGESTIONS[activeRoute] || CONTEXT_SUGGESTIONS.home);
  }, [activeRoute]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
    };
  }, []);

  const buildPersonalContext = () => ({
    ...state.snapshots,
    learner: {
      name: state.profile?.name,
      role: state.profile?.persona,
      xp: state.xp,
      goalsCount: (state.goals || []).length,
      goalsTotalSaved: (state.goals || []).reduce((a, g) => a + (Number(g.savedAmount) || 0), 0),
      goalsTotalTarget: (state.goals || []).reduce((a, g) => a + (Number(g.targetAmount) || 0), 0),
      expensesLogged: (state.expenses || []).length,
      totalSpent: (state.expenses || []).reduce(
        (a, e) => a + (e.type === 'expense' ? Number(e.amount) || 0 : 0),
        0
      ),
      totalIncome: (state.expenses || []).reduce(
        (a, e) => a + (e.type === 'income' ? Number(e.amount) || 0 : 0),
        0
      ),
      activePage: activeRoute,
    },
  });

  const sendMessage = async (rawText) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    stopSpeaking();
    setSpeakingMsgId(null);

    const userMsg = { id: `u_${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const res = await askPocketSaathiAI({
      message: text,
      lang: state.lang,
      calcContext: buildPersonalContext(),
      history: messages,
    });

    setMode(res.source === 'gemini' ? 'gemini' : 'local');
    setMessages((prev) => [
      ...prev,
      {
        id: `a_${Date.now()}`,
        role: 'assistant',
        text: res.text,
        source: res.source,
        suggestedRoute: res.suggestedRoute,
      },
    ]);
    if (res.followUps?.length) setFollowUps(res.followUps);
    setLoading(false);
  };

  useEffect(() => {
    if (aiOpen && aiPrefill) {
      const prompt = aiPrefill;
      setAiPrefill('');
      sendMessage(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiOpen, aiPrefill]);

  const toggleVoiceInput = () => {
    if (!SpeechRec) return;
    if (listening) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // ignore
      }
      setListening(false);
      return;
    }

    try {
      const rec = new SpeechRec();
      rec.lang = SPEECH_LOCALES[state.lang] || 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          setInput(transcript);
          sendMessage(transcript);
        }
      };
      rec.onerror = () => setListening(false);
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const toggleSpeakMsg = (msg) => {
    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
    } else {
      setSpeakingMsgId(msg.id);
      speakText(msg.text, state.lang, () => setSpeakingMsgId(null));
    }
  };

  const clearChat = () => {
    stopSpeaking();
    setSpeakingMsgId(null);
    setMessages([{ id: 'welcome', role: 'assistant', text: t.ai.welcome, source: 'local' }]);
    setFollowUps(CONTEXT_SUGGESTIONS[activeRoute] || CONTEXT_SUGGESTIONS.home);
  };

  return (
    <>
      {!aiOpen && (
        <button
          type="button"
          className="ai-fab ai-fab-pulse no-print"
          onClick={() => setAiOpen(true)}
          aria-label="Open PocketSaathi AI Assistant"
        >
          <PocketSaathiLogo size={24} inline />
          <span>{t.ai.name}</span>
          <span className={`ai-live-dot ${mode === 'gemini' ? 'live' : ''}`} />
        </button>
      )}

      {aiOpen && (
        <aside className="ai-drawer anim-pop no-print" aria-label="PocketSaathi AI Chat Window">
          <div className="ai-header">
            <div style={{ minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: '0.96rem' }}>
                <PocketSaathiLogo size={22} inline /> {t.ai.name}
                <span className={`ai-status-pill ${mode === 'gemini' ? 'live' : ''}`}>
                  <span className="ai-dot-inline" />
                  {mode === 'gemini' ? 'Gemini Live' : 'Local AI'}
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.78)', marginTop: 2 }}>
                {mode === 'gemini' ? t.ai.liveMode : t.ai.localMode} • Personalized for {state.profile.name}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff' }}
                onClick={clearChat}
                title={t.ai.clear}
                aria-label={t.ai.clear}
              >
                <Trash2 size={14} />
              </button>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.12)', border: 'none', color: '#fff' }}
                onClick={() => setAiOpen(false)}
                aria-label={t.common.close}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div
            style={{
              fontSize: '0.7rem',
              padding: '6px 14px',
              background: 'var(--amber-soft)',
              color: 'var(--text)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              borderBottom: '1px solid var(--border)',
            }}
          >
            <ShieldAlert size={13} color="var(--amber)" style={{ flexShrink: 0 }} />
            <span>Educational only • Never share OTP, PIN, or passwords</span>
          </div>

          <div className="ai-messages">
            {messages.map((m) => (
              <div key={m.id} className={`msg-bubble ${m.role} anim-fade-up`}>
                {m.text}
                {m.role === 'assistant' && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {isSpeechSupported() && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                        onClick={() => toggleSpeakMsg(m)}
                      >
                        {speakingMsgId === m.id ? <VolumeX size={12} /> : <Volume2 size={12} />}
                        <span>{speakingMsgId === m.id ? 'Stop' : 'Listen'}</span>
                      </button>
                    )}
                    {m.suggestedRoute && m.suggestedRoute !== activeRoute && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '4px 9px', fontSize: '0.72rem' }}
                        onClick={() => navigate(m.suggestedRoute)}
                      >
                        Open {m.suggestedRoute} lab <ArrowRight size={12} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="msg-bubble assistant">
                <div className="typing-dots" aria-label="Thinking">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="ai-chips">
            {followUps.slice(0, 4).map((q) => (
              <button key={q} type="button" className="ai-chip" onClick={() => sendMessage(q)}>
                {q}
              </button>
            ))}
          </div>

          <form
            className="ai-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
          >
            {SpeechRec && (
              <button
                type="button"
                className={`btn btn-sm ${listening ? 'btn-danger-soft' : 'btn-ghost'}`}
                onClick={toggleVoiceInput}
                title={listening ? 'Stop listening' : 'Speak your question'}
                aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              >
                {listening ? <MicOff size={15} /> : <Mic size={15} />}
              </button>
            )}
            <input
              type="text"
              className="text-input"
              style={{ padding: '9px 12px', fontSize: '0.86rem' }}
              placeholder={listening ? 'Listening...' : t.ai.placeholder}
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !input.trim()}>
              <Send size={15} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
