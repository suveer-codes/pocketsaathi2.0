import React from 'react';
import { X, BookOpen, Lightbulb, Users, HelpCircle } from 'lucide-react';
import { GLOSSARY } from '../data/glossary.js';
import { useApp } from '../context/AppContext.jsx';

export function TermModal() {
  const { activeTermKey, setActiveTermKey, t } = useApp();
  if (!activeTermKey) return null;

  const entry = GLOSSARY[activeTermKey];
  if (!entry) return null;

  return (
    <div className="modal-overlay" onClick={() => setActiveTermKey(null)} role="dialog" aria-modal="true">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <div>
            <span className="badge badge-teal" style={{ marginBottom: 8 }}>
              <BookOpen size={12} /> Beginner Term Guide
            </span>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800 }}>{entry.term}</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={() => setActiveTermKey(null)}
            aria-label={t.common.close}
          >
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="explain-box">
            <div className="explain-title">1. Simple Definition</div>
            <p>{entry.short}</p>
          </div>

          <div className="card" style={{ padding: 14, background: 'var(--surface-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: '0.84rem', marginBottom: 4 }}>
              <Lightbulb size={15} color="var(--amber)" /> 2. Real-Life Example
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{entry.example}</p>
          </div>

          <div className="card" style={{ padding: 14, background: 'var(--surface-muted)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 800, fontSize: '0.84rem', marginBottom: 4 }}>
              <Users size={15} color="var(--teal)" /> 3. How It Affects Ordinary People
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{entry.impact}</p>
          </div>

          <div className="card" style={{ padding: 14, borderColor: 'var(--green-bright)', background: 'var(--green-soft)' }}>
            <strong style={{ fontSize: '0.82rem', color: 'var(--green)' }}>Practical Tip: </strong>
            <span style={{ fontSize: '0.86rem' }}>{entry.tip}</span>
          </div>

          <div style={{ paddingTop: 4 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, fontSize: '0.84rem', marginBottom: 4 }}>
              <HelpCircle size={14} color="var(--navy)" /> Quick FAQ
            </div>
            <p style={{ fontSize: '0.86rem', fontWeight: 700 }}>{entry.faq.q}</p>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: 2 }}>{entry.faq.a}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
