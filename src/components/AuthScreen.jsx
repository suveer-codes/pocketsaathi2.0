import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ShieldCheck,
  Sun,
  Moon,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  Landmark,
  Target,
  Wallet,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { LANGUAGES } from '../data/translations.js';
import {
  getPasswordStrength,
  isValidGmail,
  getStoredAccountsCount,
} from '../utils/auth.js';
import { PocketSaathiLogo } from './BrandLogo.jsx';

const PERSONAS = [
  'Student',
  'First-Time Banking User',
  'Working Professional',
  'Family Planner',
  'Small Business Owner',
];

const INSPIRING_QUOTES = [
  {
    text: 'Do not save what is left after spending; spend what is left after saving.',
    author: 'Timeless Money Wisdom',
  },
  {
    text: 'Small steps every single day turn simple savings into lasting freedom.',
    author: 'PocketSaathi 2.0',
  },
  {
    text: 'Financial literacy is not about being rich — it is about feeling confident with every rupee.',
    author: 'Living Money Lab',
  },
  {
    text: 'Protect your OTP and PIN like your house key — safety is the first rule of wealth.',
    author: 'Cyber Safety First',
  },
];

const FLOATING_MESSAGES = [
  { text: '💡 Save 20% on payday', delay: '0s' },
  { text: '🛡️ Scam Blocked Safely!', delay: '0.8s' },
  { text: '🎯 Goal 75% Reached', delay: '1.6s' },
  { text: '📈 +20 XP Quiz Win!', delay: '2.4s' },
];

export function AuthScreen() {
  const { state, t, setPref, signUpAccount, loginAccount, resetPasswordAccount } = useApp();

  const existingCount = getStoredAccountsCount();
  const [mode, setMode] = useState(existingCount > 0 ? 'login' : 'signup'); // 'login' | 'signup' | 'reset'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [persona, setPersona] = useState('Student');
  const [remember, setRemember] = useState(true);
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setQuoteIdx((i) => (i + 1) % INSPIRING_QUOTES.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const currentQuote = INSPIRING_QUOTES[quoteIdx];

  const strength = getPasswordStrength(password);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setNotice('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'signup') {
      if (name.trim().length < 2) {
        setError('Please enter your full name (at least 2 characters).');
        return;
      }
      if (!isValidGmail(email)) {
        setError('Please enter a valid Gmail address ending with @gmail.com.');
        return;
      }
      if (password.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter carefully.');
        return;
      }

      setSubmitting(true);
      try {
        await signUpAccount({ name, email, password, persona, remember });
      } catch (err) {
        setError(err.message || 'Could not create account.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'login') {
      if (!isValidGmail(email)) {
        setError('Please enter a valid Gmail address ending with @gmail.com.');
        return;
      }
      if (!password) {
        setError('Please enter your password.');
        return;
      }

      setSubmitting(true);
      try {
        await loginAccount({ email, password, remember });
      } catch (err) {
        setError(err.message || 'Login failed. Please check your credentials.');
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'reset') {
      if (name.trim().length < 2) {
        setError('Enter the exact name used when creating your account.');
        return;
      }
      if (!isValidGmail(email)) {
        setError('Enter your registered Gmail address.');
        return;
      }
      if (password.length < 6) {
        setError('New password must be at least 6 characters long.');
        return;
      }
      if (password !== confirmPassword) {
        setError('New passwords do not match.');
        return;
      }

      setSubmitting(true);
      try {
        await resetPasswordAccount({ name, email, newPassword: password });
        setMode('login');
        setPassword('');
        setConfirmPassword('');
        setNotice('Password updated! You can now log in with your new password.');
      } catch (err) {
        setError(err.message || 'Could not reset password.');
      } finally {
        setSubmitting(false);
      }
    }
  };

  return (
    <div className="auth-page">
      {/* Top utility controls */}
      <div className="auth-topbar">
        <div className="auth-brand-inline">
          <PocketSaathiLogo size={38} />
          <div>
            <div className="brand-title" style={{ color: 'var(--text)', fontSize: '1rem' }}>
              PocketSaathi <span className="auth-version-pill">2.0</span>
            </div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{t.brandSub}</div>
          </div>
        </div>

        <div className="topbar-actions">
          <select
            className="lang-select"
            aria-label="Select Language"
            value={state.lang}
            onChange={(e) => setPref('lang', e.target.value)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>{l.native}</option>
            ))}
          </select>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setPref('theme', state.theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle Light/Dark Theme"
          >
            {state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>

      {/* Main Split Container */}
      <div className="auth-shell">
        {/* Left showcase panel */}
        <section className="auth-showcase auth-showcase-enhanced anim-fade-up">
          <div className="auth-sparkles-bg" aria-hidden="true">
            <span className="auth-glow-dot d1" />
            <span className="auth-glow-dot d2" />
            <span className="auth-glow-dot d3" />
            <span className="auth-glow-dot d4" />
          </div>

          <div className="auth-top-badge-row">
            <div className="hero-eyebrow" style={{ marginBottom: 0 }}>
              <PocketSaathiLogo size={20} inline /> PocketSaathi 2.0 • {t.brandSub}
            </div>
            <span className="auth-live-pill">
              <span className="auth-live-dot" /> Learn • Practice • Grow
            </span>
          </div>

          <h1 className="auth-hero-title">
            Your personal gateway to smarter money decisions.
          </h1>

          {/* Animated Rotating Quote Banner */}
          <div className="auth-quote-box">
            <div key={quoteIdx} className="auth-quote-content anim-fade-up">
              <p className="auth-quote-text">&ldquo;{currentQuote.text}&rdquo;</p>
              <span className="auth-quote-author">— {currentQuote.author}</span>
            </div>
            <div className="auth-quote-dots" role="tablist" aria-label="Quotes">
              {INSPIRING_QUOTES.map((q, idx) => (
                <button
                  key={q.author}
                  type="button"
                  role="tab"
                  aria-selected={idx === quoteIdx}
                  className={`auth-quote-dot ${idx === quoteIdx ? 'active' : ''}`}
                  onClick={() => setQuoteIdx(idx)}
                  aria-label={`Show quote ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Floating Animated Micro-Messages */}
          <div className="auth-ticker-row" aria-hidden="true">
            {FLOATING_MESSAGES.map((msg) => (
              <span
                key={msg.text}
                className="auth-floating-msg"
                style={{ animationDelay: msg.delay }}
              >
                {msg.text}
              </span>
            ))}
          </div>

          <p className="auth-hero-desc">
            Sign in with your Name, Gmail, and Password to unlock interactive labs, save your
            personal progress, track daily expenses, set financial goals, and earn XP badges.
          </p>

          <div className="auth-feature-list">
            <div className="auth-feature-item auth-stagger-1">
              <div className="auth-feature-icon"><Landmark size={18} /></div>
              <div>
                <strong>12+ Interactive Financial Labs</strong>
                <span>Loans, Savings, SIP Investments, Taxes, Inflation, Currency &amp; Scam Safety.</span>
              </div>
            </div>
            <div className="auth-feature-item auth-stagger-2">
              <div className="auth-feature-icon"><Target size={18} /></div>
              <div>
                <strong>Personal Goals Planner</strong>
                <span>Track savings targets, deposit progress, and projected completion dates.</span>
              </div>
            </div>
            <div className="auth-feature-item auth-stagger-3">
              <div className="auth-feature-icon"><Wallet size={18} /></div>
              <div>
                <strong>Daily Expense Tracker</strong>
                <span>Log daily spending by category with live charts and CSV export.</span>
              </div>
            </div>
            <div className="auth-feature-item auth-stagger-4">
              <div className="auth-feature-icon"><GraduationCap size={18} /></div>
              <div>
                <strong>Streaks, XP, Badges &amp; AI Assistant</strong>
                <span>Each learner gets their own private dashboard, quiz history, and streak.</span>
              </div>
            </div>
          </div>

          <div className="auth-trust-bar">
            <ShieldCheck size={17} style={{ color: '#5eead4', flexShrink: 0 }} />
            <span>
              <strong>Safe Learning Login:</strong> Never use your real bank password, ATM PIN, or
              OTP. Accounts are hashed (SHA-256) and stored locally on this browser.
            </span>
          </div>
        </section>

        {/* Right auth card */}
        <section className="auth-card auth-card-enhanced anim-pop">
          <div className="auth-card-logo-row">
            <PocketSaathiLogo size={48} />
            <div>
              <span className="badge badge-teal" style={{ fontSize: '0.68rem' }}>Secure Learning Access</span>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Enter your credentials to begin
              </div>
            </div>
          </div>
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Log In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Create Account
            </button>
          </div>

          <div className="auth-card-head">
            <h2>
              {mode === 'login' && 'Welcome back, learner'}
              {mode === 'signup' && 'Create your learning account'}
              {mode === 'reset' && 'Reset local password'}
            </h2>
            <p>
              {mode === 'login' && 'Enter your Gmail and password to continue to your dashboard.'}
              {mode === 'signup' && 'Sign up with your name, Gmail, and password to start learning.'}
              {mode === 'reset' && 'Verify your registered name and Gmail to set a new password.'}
            </p>
          </div>

          {error && (
            <div className="auth-alert error" role="alert">
              <AlertCircle size={16} style={{ flexShrink: 0 }} />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="auth-alert success" role="status">
              <CheckCircle2 size={16} style={{ flexShrink: 0 }} />
              <span>{notice}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {(mode === 'signup' || mode === 'reset') && (
              <div className="field">
                <label className="field-label" htmlFor="auth-name">
                  Full Name
                </label>
                <div className="auth-input-wrap">
                  <User size={16} className="auth-input-icon" />
                  <input
                    id="auth-name"
                    type="text"
                    className="auth-input"
                    placeholder="e.g., Divya Sharma"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>
            )}

            <div className="field">
              <label className="field-label" htmlFor="auth-email">
                Gmail Address
              </label>
              <div className="auth-input-wrap">
                <Mail size={16} className="auth-input-icon" />
                <input
                  id="auth-email"
                  type="email"
                  className="auth-input"
                  placeholder="yourname@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            {mode === 'signup' && (
              <div className="field">
                <label className="field-label" htmlFor="auth-persona">
                  I am learning as a...
                </label>
                <select
                  id="auth-persona"
                  className="select-input"
                  value={persona}
                  onChange={(e) => setPersona(e.target.value)}
                >
                  {PERSONAS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="field">
              <div className="field-row">
                <label className="field-label" htmlFor="auth-password">
                  {mode === 'reset' ? 'New Password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => switchMode('reset')}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="auth-input-wrap">
                <Lock size={16} className="auth-input-icon" />
                <input
                  id="auth-password"
                  type={showPwd ? 'text' : 'password'}
                  className="auth-input"
                  placeholder={mode === 'login' ? 'Enter your password' : 'Minimum 6 characters'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPwd((v) => !v)}
                  aria-label={showPwd ? 'Hide password' : 'Show password'}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {(mode === 'signup' || mode === 'reset') && password && (
                <div className="pwd-strength-wrap">
                  <div className="pwd-strength-bars">
                    {[1, 2, 3, 4].map((lvl) => (
                      <span
                        key={lvl}
                        className="pwd-strength-seg"
                        style={{
                          background:
                            strength.score >= lvl ? strength.color : 'var(--surface-muted)',
                        }}
                      />
                    ))}
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: strength.color }}>
                    {strength.label}
                  </span>
                </div>
              )}
            </div>

            {(mode === 'signup' || mode === 'reset') && (
              <div className="field">
                <label className="field-label" htmlFor="auth-confirm">
                  Confirm {mode === 'reset' ? 'New ' : ''}Password
                </label>
                <div className="auth-input-wrap">
                  <KeyRound size={16} className="auth-input-icon" />
                  <input
                    id="auth-confirm"
                    type={showConfirm ? 'text' : 'password'}
                    className="auth-input"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    onClick={() => setShowConfirm((v) => !v)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>
            )}

            {mode !== 'reset' && (
              <label className="auth-remember">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <span>Keep me logged in on this browser</span>
              </label>
            )}

            <button
              type="submit"
              className="btn btn-primary auth-submit"
              disabled={submitting}
            >
              {mode === 'login' && (submitting ? 'Signing in...' : 'Log In to Dashboard')}
              {mode === 'signup' && (submitting ? 'Creating account...' : 'Create Account & Start Learning')}
              {mode === 'reset' && (submitting ? 'Updating...' : 'Update Password')}
              <ArrowRight size={16} />
            </button>
          </form>

          <div className="auth-switch-footer">
            {mode === 'login' && (
              <>
                New to PocketSaathi 2.0?{' '}
                <button type="button" className="auth-link-btn" onClick={() => switchMode('signup')}>
                  Create an account
                </button>
              </>
            )}
            {mode === 'signup' && (
              <>
                Already have an account?{' '}
                <button type="button" className="auth-link-btn" onClick={() => switchMode('login')}>
                  Log in here
                </button>
              </>
            )}
            {mode === 'reset' && (
              <>
                Remembered your password?{' '}
                <button type="button" className="auth-link-btn" onClick={() => switchMode('login')}>
                  Back to Log In
                </button>
              </>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
