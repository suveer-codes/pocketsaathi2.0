import React, { useState, useEffect } from 'react';
import { X, ShieldCheck, UserCircle, LogOut, Mail, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { ACHIEVEMENTS } from '../data/dailyTips.js';

const PERSONAS = [
  'Student',
  'First-Time Banking User',
  'Working Professional',
  'Family Planner',
  'Small Business Owner',
];

export function ProfileModal() {
  const {
    profileModalOpen,
    setProfileModalOpen,
    state,
    updateAccountProfile,
    changeAccountPassword,
    logoutAccount,
  } = useApp();

  const [tab, setTab] = useState('profile'); // 'profile' | 'password'
  const [name, setName] = useState(state.profile.name || '');
  const [persona, setPersona] = useState(state.profile.persona || 'Student');
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (profileModalOpen) {
      setName(state.profile.name || '');
      setPersona(state.profile.persona || 'Student');
      setError('');
      setNotice('');
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
    }
  }, [profileModalOpen, state.profile.name, state.profile.persona]);

  if (!profileModalOpen) return null;

  const unlockedBadges = ACHIEVEMENTS.filter((a) => a.check(state)).length;

  const handleSaveProfile = (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      updateAccountProfile({ name, persona });
      setNotice('Profile updated successfully!');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    }
  };

  const handleChangePwd = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (newPwd.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPwd !== confirmPwd) {
      setError('New passwords do not match.');
      return;
    }
    try {
      await changeAccountPassword(currentPwd, newPwd);
      setCurrentPwd('');
      setNewPwd('');
      setConfirmPwd('');
      setNotice('Password changed successfully!');
    } catch (err) {
      setError(err.message || 'Could not change password.');
    }
  };

  return (
    <div className="modal-overlay" onClick={() => setProfileModalOpen(false)} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
          <div>
            <span className="badge badge-teal" style={{ marginBottom: 6 }}>
              <UserCircle size={12} /> Learner Account
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{state.profile.name}</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2, display: 'flex', alignItems: 'center', gap: 5 }}>
              <Mail size={13} /> {state.profile.email}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={() => setProfileModalOpen(false)} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="grid-3" style={{ gap: 10, marginBottom: 16 }}>
          <div className="card" style={{ padding: 10, textAlign: 'center', background: 'var(--surface-muted)', border: 'none' }}>
            <strong style={{ fontSize: '1.05rem', color: 'var(--teal)' }}>{state.xp}</strong>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Total XP</div>
          </div>
          <div className="card" style={{ padding: 10, textAlign: 'center', background: 'var(--surface-muted)', border: 'none' }}>
            <strong style={{ fontSize: '1.05rem', color: 'var(--amber)' }}>{state.streak?.count || 1}d</strong>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Streak</div>
          </div>
          <div className="card" style={{ padding: 10, textAlign: 'center', background: 'var(--surface-muted)', border: 'none' }}>
            <strong style={{ fontSize: '1.05rem', color: 'var(--green)' }}>
              {unlockedBadges}/{ACHIEVEMENTS.length}
            </strong>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Badges</div>
          </div>
        </div>

        <div className="tabs" style={{ marginBottom: 14 }}>
          <button
            type="button"
            className={`tab-btn ${tab === 'profile' ? 'active' : ''}`}
            onClick={() => { setTab('profile'); setError(''); setNotice(''); }}
          >
            <UserCircle size={14} /> Edit Profile
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'password' ? 'active' : ''}`}
            onClick={() => { setTab('password'); setError(''); setNotice(''); }}
          >
            <KeyRound size={14} /> Change Password
          </button>
        </div>

        {error && (
          <div className="auth-alert error" role="alert" style={{ marginBottom: 12 }}>
            <AlertCircle size={15} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="auth-alert success" role="status" style={{ marginBottom: 12 }}>
            <CheckCircle2 size={15} style={{ flexShrink: 0 }} />
            <span>{notice}</span>
          </div>
        )}

        {tab === 'profile' ? (
          <form onSubmit={handleSaveProfile}>
            <div className="field">
              <label className="field-label" htmlFor="ps-profile-name">Full Name</label>
              <input
                id="ps-profile-name"
                type="text"
                className="text-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="ps-profile-persona">I am learning as a...</label>
              <select
                id="ps-profile-persona"
                className="select-input"
                value={persona}
                onChange={(e) => setPersona(e.target.value)}
              >
                {PERSONAS.map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Save Profile Changes
            </button>
          </form>
        ) : (
          <form onSubmit={handleChangePwd}>
            <div className="field">
              <label className="field-label" htmlFor="ps-cur-pwd">Current Password</label>
              <input
                id="ps-cur-pwd"
                type="password"
                className="text-input"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="ps-new-pwd">New Password (min 6 chars)</label>
              <input
                id="ps-new-pwd"
                type="password"
                className="text-input"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label className="field-label" htmlFor="ps-conf-pwd">Confirm New Password</label>
              <input
                id="ps-conf-pwd"
                type="password"
                className="text-input"
                value={confirmPwd}
                onChange={(e) => setConfirmPwd(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Update Password
            </button>
          </form>
        )}

        <div className="notice-box" style={{ marginTop: 14 }}>
          <ShieldCheck size={16} style={{ flexShrink: 0, color: 'var(--teal-dark)' }} />
          <div>
            Stored locally on this browser with SHA-256 salted password hashing. Never use real bank PINs or OTPs.
          </div>
        </div>

        <button
          type="button"
          className="btn btn-danger-soft btn-sm"
          style={{ marginTop: 12, width: '100%' }}
          onClick={logoutAccount}
        >
          <LogOut size={14} /> Log Out of PocketSaathi 2.0
        </button>
      </div>
    </div>
  );
}
