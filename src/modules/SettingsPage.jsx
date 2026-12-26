import React from 'react';
import { Globe, Sun, Moon, Type, Trash2, Bookmark, UserCircle, LogOut } from 'lucide-react';
import { LANGUAGES } from '../data/translations.js';
import { useApp } from '../context/AppContext.jsx';

export function SettingsPage() {
  const {
    state,
    t,
    setPref,
    deleteScenario,
    clearAllLocalData,
    setProfileModalOpen,
    logoutAccount,
  } = useApp();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 4 }}>{t.settings.title}</h2>
        <p className="card-subtitle" style={{ marginBottom: 18 }}>{t.settings.sub}</p>

        <div className="grid-3">
          {/* Language */}
          <div className="card" style={{ background: 'var(--surface-muted)', padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 10 }}>
              <Globe size={17} color="var(--teal)" /> {t.settings.languageLabel}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`tab-btn ${state.lang === l.code ? 'active' : ''}`}
                  style={{ justifyContent: 'center' }}
                  onClick={() => setPref('lang', l.code)}
                >
                  {l.native}
                </button>
              ))}
            </div>
          </div>

          {/* Theme */}
          <div className="card" style={{ background: 'var(--surface-muted)', padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 10 }}>
              {state.theme === 'dark' ? <Moon size={17} color="var(--teal)" /> : <Sun size={17} color="var(--amber)" />}
              {t.settings.themeLabel}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className={`tab-btn ${state.theme === 'light' ? 'active' : ''}`}
                style={{ justifyContent: 'center' }}
                onClick={() => setPref('theme', 'light')}
              >
                <Sun size={14} /> {t.settings.light}
              </button>
              <button
                type="button"
                className={`tab-btn ${state.theme === 'dark' ? 'active' : ''}`}
                style={{ justifyContent: 'center' }}
                onClick={() => setPref('theme', 'dark')}
              >
                <Moon size={14} /> {t.settings.dark}
              </button>
            </div>
          </div>

          {/* Font Size */}
          <div className="card" style={{ background: 'var(--surface-muted)', padding: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, marginBottom: 10 }}>
              <Type size={17} color="var(--green)" /> {t.settings.fontSizeLabel}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className={`tab-btn ${state.fontSize === 'normal' ? 'active' : ''}`}
                style={{ justifyContent: 'center' }}
                onClick={() => setPref('fontSize', 'normal')}
              >
                {t.settings.normalFont}
              </button>
              <button
                type="button"
                className={`tab-btn ${state.fontSize === 'large' ? 'active' : ''}`}
                style={{ justifyContent: 'center' }}
                onClick={() => setPref('fontSize', 'large')}
              >
                {t.settings.largeFont}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Local Profile */}
      <section className="card">
        <div className="card-header" style={{ marginBottom: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <UserCircle size={34} color="var(--teal)" />
            <div>
              <h3 className="card-title">{state.profile.name}</h3>
              <p className="card-subtitle">
                {state.profile.email} • Role: {state.profile.persona} • Account saved locally in this browser
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => setProfileModalOpen(true)}>
              Account &amp; Password
            </button>
            <button type="button" className="btn btn-danger-soft btn-sm" onClick={logoutAccount}>
              <LogOut size={14} /> Log Out
            </button>
          </div>
        </div>
      </section>

      {/* Saved Scenarios */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Bookmark size={18} color="var(--teal)" /> Saved Calculator Scenarios ({state.savedScenarios.length})
            </h2>
            <p className="card-subtitle">Your saved experiments stay safely in this browser.</p>
          </div>
          <button type="button" className="btn btn-danger-soft btn-sm" onClick={clearAllLocalData}>
            <Trash2 size={14} /> Reset All Local Data
          </button>
        </div>

        {state.savedScenarios.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            No scenarios saved yet. Click <strong>Save Scenario</strong> inside any calculator lab to bookmark your calculations here!
          </p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {state.savedScenarios.map((s) => (
              <div
                key={s.id}
                className="card"
                style={{
                  padding: 13,
                  background: 'var(--surface-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="badge badge-teal">{s.module}</span>
                    <strong style={{ fontSize: '0.9rem' }}>{s.title}</strong>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: 3 }}>{s.summary}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{s.savedAt}</div>
                </div>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => deleteScenario(s.id)}
                  title="Delete scenario"
                  aria-label="Delete scenario"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
