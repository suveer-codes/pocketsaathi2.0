import React from 'react';
import {
  RotateCcw,
  GitCompare,
  BookmarkPlus,
  Printer,
  HelpCircle,
} from 'lucide-react';
import { PocketSaathiLogo } from './BrandLogo.jsx';
import { useApp } from '../context/AppContext.jsx';

/** Inline clickable financial term badge that opens the Beginner Glossary Modal */
export function TermHelp({ termKey, label }) {
  const { setActiveTermKey } = useApp();
  return (
    <button
      type="button"
      className="term-chip"
      onClick={() => setActiveTermKey(termKey)}
      title={`Learn what ${label || termKey} means`}
    >
      <HelpCircle size={11} />
      {label || termKey}
    </button>
  );
}

/** Synchronized numeric input + visual range slider */
export function SliderField({
  label,
  value,
  min,
  max,
  step = 1,
  prefix = '',
  suffix = '',
  termKey,
  onChange,
  formatMin,
  formatMax,
}) {
  const pct = max > min ? Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100)) : 0;

  return (
    <div className="field">
      <div className="field-row">
        <label className="field-label">
          <span>{label}</span>
          {termKey && <TermHelp termKey={termKey} label="?" />}
        </label>
        <div className="field-input-wrap">
          {prefix && <span className="field-prefix">{prefix}</span>}
          <input
            type="number"
            className="field-num"
            value={value}
            min={min}
            max={max * 5}
            step={step}
            aria-label={label}
            onChange={(e) => {
              const v = e.target.value === '' ? 0 : Number(e.target.value);
              if (Number.isFinite(v)) onChange(Math.max(0, v));
            }}
          />
          {suffix && <span className="field-prefix">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        className="slider"
        style={{ '--pct': `${pct}%` }}
        min={min}
        max={max}
        step={step}
        value={Math.min(max, Math.max(min, value))}
        aria-label={`${label} slider`}
        onChange={(e) => onChange(Number(e.target.value))}
      />
      <div className="slider-scale">
        <span>{formatMin ?? `${prefix}${min}${suffix}`}</span>
        <span>{formatMax ?? `${prefix}${max}${suffix}`}</span>
      </div>
    </div>
  );
}

/** Universal Action Bar present on every calculator/simulator */
export function CalcToolbar({
  badges = [],
  onReset,
  showCompare,
  onToggleCompare,
  onSave,
  aiPrompt,
}) {
  const { t, openAIWithPrompt } = useApp();

  return (
    <div className="calc-toolbar no-print">
      <div className="toolbar-group">
        {badges.map((b, i) => (
          <span key={i} className={`badge badge-${b.variant || 'navy'}`}>
            {b.text}
          </span>
        ))}
      </div>
      <div className="toolbar-group">
        {onReset && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
            <RotateCcw size={14} /> {t.common.reset}
          </button>
        )}
        {onToggleCompare && (
          <button
            type="button"
            className={`btn btn-sm ${showCompare ? 'btn-navy' : 'btn-ghost'}`}
            onClick={onToggleCompare}
          >
            <GitCompare size={14} /> {showCompare ? t.common.hideCompare : t.common.compare}
          </button>
        )}
        {onSave && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={onSave}>
            <BookmarkPlus size={14} /> {t.common.saveScenario}
          </button>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}>
          <Printer size={14} /> {t.common.print}
        </button>
        {aiPrompt && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => openAIWithPrompt(aiPrompt)}
          >
            <PocketSaathiLogo size={16} inline /> {t.common.askAI}
          </button>
        )}
      </div>
    </div>
  );
}

/** Clean custom Recharts Tooltip matching our light/dark tokens */
export function ChartTooltip({ active, payload, label, formatter }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div
      style={{
        background: 'var(--surface-elevated)',
        border: '1px solid var(--border-strong)',
        borderRadius: 12,
        padding: '10px 12px',
        boxShadow: 'var(--shadow-md)',
        fontSize: '0.82rem',
      }}
    >
      {label && <div style={{ fontWeight: 800, marginBottom: 4 }}>{label}</div>}
      {payload.map((entry, idx) => (
        <div
          key={idx}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 14,
            marginTop: 2,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--text-secondary)' }}>
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: entry.color || entry.fill || 'var(--teal)',
              }}
            />
            {entry.name}
          </span>
          <strong className="tabular">
            {formatter ? formatter(entry.value, entry.name) : entry.value}
          </strong>
        </div>
      ))}
    </div>
  );
}
