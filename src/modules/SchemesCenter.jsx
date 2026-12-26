import React, { useState, useMemo, useEffect } from 'react';
import {
  Building2,
  Volume2,
  VolumeX,
  ExternalLink,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { speakText, stopSpeaking, isSpeechSupported } from '../services/voiceHelper.js';

const SCHEMES = [
  {
    id: 'ppf',
    name: 'Public Provident Fund (PPF)',
    group: ['Family', 'Student'],
    tag: 'Long-Term Savings',
    highlight: '15-year safe government-backed savings with tax-free maturity.',
    benefit: 'Start with as little as ₹500 per year. Ideal for building steady long-term wealth.',
    minAmount: '₹500 / year',
    url: 'https://www.nsiindia.gov.in',
  },
  {
    id: 'ssy',
    name: 'Sukanya Samriddhi Yojana (SSY)',
    group: ['Women & Girl Child', 'Family'],
    tag: 'Girl Child Education',
    highlight: 'Special high-safety savings scheme for a girl child below age 10.',
    benefit: 'Helps families build a dedicated education and future fund with strong government backing.',
    minAmount: '₹250 / year',
    url: 'https://www.nsiindia.gov.in',
  },
  {
    id: 'pmjdy',
    name: 'PM Jan Dhan Yojana (PMJDY)',
    group: ['Farmer / Rural', 'Student', 'Women & Girl Child'],
    tag: 'Zero-Balance Bank Account',
    highlight: 'Opens a zero-balance savings account with free RuPay debit card.',
    benefit: 'Great for first-time banking users and rural households to receive direct benefits safely.',
    minAmount: '₹0 minimum',
    url: 'https://pmjdy.gov.in',
  },
  {
    id: 'apy',
    name: 'Atal Pension Yojana (APY)',
    group: ['Farmer / Rural', 'Family'],
    tag: 'Monthly Pension',
    highlight: 'Guaranteed monthly pension between ₹1,000 and ₹5,000 after age 60.',
    benefit: 'Designed especially for workers in the unorganized sector aged 18–40.',
    minAmount: 'Small monthly contribution',
    url: 'https://www.npscra.nsdl.co.in',
  },
  {
    id: 'pmsby',
    name: 'PM Suraksha Bima Yojana (PMSBY)',
    group: ['Farmer / Rural', 'Family', 'Student'],
    tag: 'Accident Insurance',
    highlight: 'Affordable accidental insurance cover up to ₹2 lakh for a tiny yearly fee.',
    benefit: 'Protects families from sudden accidental loss via automatic bank debit.',
    minAmount: '₹20 / year',
    url: 'https://financialservices.gov.in',
  },
  {
    id: 'kvp',
    name: 'Kisan Vikas Patra (KVP)',
    group: ['Farmer / Rural', 'Family'],
    tag: 'Post Office Savings',
    highlight: 'Simple fixed-return post office certificate designed to double savings over time.',
    benefit: 'Easy to understand and open at any Indian post office with no upper deposit limit.',
    minAmount: '₹1,000',
    url: 'https://www.nsiindia.gov.in',
  },
];

const FILTERS = ['All', 'Student', 'Farmer / Rural', 'Women & Girl Child', 'Family'];

export function SchemesCenter() {
  const { state } = useApp();
  const [groupFilter, setGroupFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [speakingId, setSpeakingId] = useState(null);

  useEffect(() => () => stopSpeaking(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCHEMES.filter((s) => {
      const matchGroup = groupFilter === 'All' || s.group.includes(groupFilter);
      const matchQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.highlight.toLowerCase().includes(q) ||
        s.tag.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  }, [groupFilter, query]);

  const toggleSpeak = (scheme) => {
    if (speakingId === scheme.id) {
      stopSpeaking();
      setSpeakingId(null);
    } else {
      setSpeakingId(scheme.id);
      speakText(`${scheme.name}. ${scheme.highlight} ${scheme.benefit}`, state.lang, () =>
        setSpeakingId(null)
      );
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card anim-fade-up">
        <div className="card-header">
          <div>
            <h2 className="card-title">
              <Building2 size={20} color="var(--teal)" /> Govt Savings Schemes &amp; Help
            </h2>
            <p className="card-subtitle">
              Beginner guide to popular Indian government-backed savings &amp; protection schemes.
            </p>
          </div>
          <span className="badge badge-green">Official Info</span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14, alignItems: 'center' }}>
          <div className="tabs">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                className={`tab-btn ${groupFilter === f ? 'active' : ''}`}
                onClick={() => setGroupFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="auth-input-wrap" style={{ flex: '1 1 220px', maxWidth: 320 }}>
            <Search size={15} className="auth-input-icon" />
            <input
              type="text"
              className="auth-input"
              style={{ padding: '7px 10px 7px 34px' }}
              placeholder="Search PPF, Pension, Jan Dhan..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid-2">
          {filtered.map((scheme, idx) => {
            const isSpeaking = speakingId === scheme.id;
            return (
              <div
                key={scheme.id}
                className="guide-step-card anim-fade-up interactive-text-pulse"
                style={{ animationDelay: `${idx * 45}ms` }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, flexWrap: 'wrap' }}>
                  <span className="badge badge-teal">{scheme.tag}</span>
                  <span className="badge badge-amber">{scheme.minAmount}</span>
                </div>
                <strong style={{ fontSize: '1.02rem' }}>{scheme.name}</strong>
                <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {scheme.highlight}
                </p>
                <div className="explain-box" style={{ padding: '10px 12px', fontSize: '0.82rem' }}>
                  {scheme.benefit}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 'auto' }}>
                  {isSpeechSupported() && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => toggleSpeak(scheme)}
                    >
                      {isSpeaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                      <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
                    </button>
                  )}
                  <a
                    href={scheme.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-primary btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    Official Portal <ExternalLink size={13} />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="notice-box anim-fade-up">
        <ShieldCheck size={17} color="var(--teal-dark)" style={{ flexShrink: 0 }} />
        <span>
          Educational summary only — interest rates and rules are updated periodically by the Government of India. Always verify on the official portal ending in <strong>.gov.in</strong> before applying.
        </span>
      </div>
    </div>
  );
}
