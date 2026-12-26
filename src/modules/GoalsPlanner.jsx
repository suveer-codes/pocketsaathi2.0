import React, { useState, useMemo } from 'react';
import {
  Target,
  Plus,
  Trash2,
  TrendingUp,
  CheckCircle2,
  Calendar,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import { formatINR, formatCompactINR } from '../utils/financeMath.js';
import { ChartTooltip } from '../components/SharedUI.jsx';
import { PocketSaathiLogo } from '../components/BrandLogo.jsx';

const GOAL_CATEGORIES = [
  'Safety Net',
  'Education',
  'Gadgets',
  'Vehicle',
  'Travel',
  'Home',
  'Family',
  'Business',
];

function computeGoalMeta(goal) {
  const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
  const pct = goal.targetAmount > 0 ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100)) : 0;
  const monthly = Math.max(100, Number(goal.monthlyContribution) || 1000);
  const monthsLeft = remaining === 0 ? 0 : Math.ceil(remaining / monthly);

  let etaLabel = 'Completed!';
  if (monthsLeft > 0) {
    const eta = new Date();
    eta.setMonth(eta.getMonth() + monthsLeft);
    etaLabel = eta.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  }
  return { remaining, pct, monthsLeft, etaLabel };
}

export function GoalsPlanner() {
  const { state, addGoal, updateGoalDeposit, deleteGoal, openAIWithPrompt } = useApp();
  const goals = state.goals || [];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Education');
  const [targetAmount, setTargetAmount] = useState('50000');
  const [savedAmount, setSavedAmount] = useState('5000');
  const [monthlyContribution, setMonthlyContribution] = useState('3000');
  const [formError, setFormError] = useState('');

  const totals = useMemo(() => {
    const totalTarget = goals.reduce((acc, g) => acc + (Number(g.targetAmount) || 0), 0);
    const totalSaved = goals.reduce((acc, g) => acc + (Number(g.savedAmount) || 0), 0);
    const completed = goals.filter((g) => g.savedAmount >= g.targetAmount).length;
    const overallPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;
    return { totalTarget, totalSaved, completed, overallPct };
  }, [goals]);

  const chartData = useMemo(
    () =>
      goals.map((g) => ({
        name: g.title.length > 14 ? `${g.title.slice(0, 14)}…` : g.title,
        Saved: g.savedAmount,
        Target: g.targetAmount,
      })),
    [goals]
  );

  const handleAdd = (e) => {
    e.preventDefault();
    setFormError('');
    const tAmt = Number(targetAmount);
    const sAmt = Number(savedAmount) || 0;
    const mAmt = Number(monthlyContribution);

    if (!title.trim()) {
      setFormError('Please enter a goal name.');
      return;
    }
    if (!Number.isFinite(tAmt) || tAmt <= 0) {
      setFormError('Target amount must be greater than ₹0.');
      return;
    }
    if (sAmt < 0) {
      setFormError('Saved amount cannot be negative.');
      return;
    }
    if (!Number.isFinite(mAmt) || mAmt <= 0) {
      setFormError('Monthly contribution must be greater than ₹0.');
      return;
    }

    addGoal({
      title,
      category,
      targetAmount: tAmt,
      savedAmount: sAmt,
      monthlyContribution: mAmt,
    });
    setTitle('');
    setSavedAmount('0');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* KPI Summary */}
      <section className="grid-4">
        <div className="stat-card accent-teal">
          <span className="stat-label">
            <span>Active Goals</span>
            <Target size={15} color="var(--teal)" />
          </span>
          <span className="stat-value">{goals.length}</span>
          <span className="stat-hint">{totals.completed} completed</span>
        </div>

        <div className="stat-card accent-green">
          <span className="stat-label">
            <span>Total Saved</span>
            <TrendingUp size={15} color="var(--green)" />
          </span>
          <span className="stat-value">{formatCompactINR(totals.totalSaved)}</span>
          <span className="stat-hint">{formatINR(totals.totalSaved)} set aside</span>
        </div>

        <div className="stat-card accent-navy">
          <span className="stat-label">
            <span>Combined Target</span>
            <Calendar size={15} color="var(--sky)" />
          </span>
          <span className="stat-value">{formatCompactINR(totals.totalTarget)}</span>
          <span className="stat-hint">{formatINR(Math.max(0, totals.totalTarget - totals.totalSaved))} remaining</span>
        </div>

        <div className="stat-card accent-amber">
          <span className="stat-label">
            <span>Overall Progress</span>
            <CheckCircle2 size={15} color="var(--amber)" />
          </span>
          <span className="stat-value">{totals.overallPct}%</span>
          <span className="stat-hint">Across all your goals</span>
        </div>
      </section>

      {/* Add Goal + Chart */}
      <section className="calc-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Plus size={18} color="var(--teal)" /> Create New Goal
              </h2>
              <p className="card-subtitle">Plan milestones and watch your target date update live.</p>
            </div>
            <span className="badge badge-teal">+15 XP</span>
          </div>

          {formError && (
            <div className="auth-alert error" role="alert" style={{ marginBottom: 12 }}>
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleAdd}>
            <div className="field">
              <label className="field-label" htmlFor="goal-title">Goal Name</label>
              <input
                id="goal-title"
                type="text"
                className="text-input"
                placeholder="e.g., College Laptop, Family Trip"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="goal-category">Category</label>
              <select
                id="goal-category"
                className="select-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {GOAL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div className="field">
                <label className="field-label" htmlFor="goal-target">Target (₹)</label>
                <input
                  id="goal-target"
                  type="number"
                  min="100"
                  className="text-input tabular"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="goal-saved">Already Saved (₹)</label>
                <input
                  id="goal-saved"
                  type="number"
                  min="0"
                  className="text-input tabular"
                  value={savedAmount}
                  onChange={(e) => setSavedAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="goal-monthly">Monthly Contribution (₹)</label>
              <input
                id="goal-monthly"
                type="number"
                min="100"
                className="text-input tabular"
                value={monthlyContribution}
                onChange={(e) => setMonthlyContribution(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Plus size={16} /> Add Financial Goal
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Saved vs. Target Progress</h2>
              <p className="card-subtitle">Visual snapshot of every financial goal you are tracking.</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                openAIWithPrompt(
                  `I have ${goals.length} financial goals totaling ${formatINR(totals.totalTarget)} with ${formatINR(totals.totalSaved)} saved so far. How can I reach my goals faster?`
                )
              }
            >
              <PocketSaathiLogo size={16} inline /> Ask AI
            </button>
          </div>

          {goals.length === 0 ? (
            <div className="explain-box">
              Add your first goal on the left to see your live progress chart and completion timeline!
            </div>
          ) : (
            <div className="chart-box-sm" style={{ height: 290 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                  <YAxis tickFormatter={formatCompactINR} stroke="var(--text-muted)" fontSize={11} width={60} />
                  <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                  <Legend />
                  <Bar dataKey="Saved" fill="#0D9488" radius={[6, 6, 0, 0]} />
                  <Bar
                    dataKey="Target"
                    fill={state.theme === 'dark' ? '#38BDF8' : '#0B2545'}
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Goals List */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Your Active Goal Cards ({goals.length})</h2>
            <p className="card-subtitle">Use the quick deposit buttons whenever you set money aside.</p>
          </div>
          <span className="badge badge-green">Saved per account</span>
        </div>

        {goals.length === 0 ? (
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            No goals yet. Create your first savings goal above to get started!
          </p>
        ) : (
          <div className="grid-2">
            {goals.map((g) => {
              const meta = computeGoalMeta(g);
              const done = meta.remaining === 0;
              return (
                <div
                  key={g.id}
                  className="card"
                  style={{
                    background: 'var(--surface-muted)',
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'flex-start' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1rem' }}>{g.title}</strong>
                        <span className={`badge badge-${done ? 'green' : 'teal'}`}>
                          {done ? 'Completed' : g.category}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 3 }}>
                        {formatINR(g.savedAmount)} of {formatINR(g.targetAmount)} • {formatINR(g.monthlyContribution)}/mo
                      </div>
                    </div>
                    <button
                      type="button"
                      className="icon-btn"
                      style={{ width: 32, height: 32 }}
                      onClick={() => deleteGoal(g.id)}
                      aria-label={`Delete ${g.title}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${meta.pct}%`,
                        background: done
                          ? 'linear-gradient(90deg, #16a34a, #22c55e)'
                          : 'linear-gradient(90deg, var(--teal), var(--green-bright))',
                      }}
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.79rem', color: 'var(--text-secondary)' }}>
                    <span><strong>{meta.pct}%</strong> reached</span>
                    <span>
                      {done
                        ? 'Target achieved!'
                        : `~${meta.monthsLeft} mo left • ETA ${meta.etaLabel}`}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 2 }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => updateGoalDeposit(g.id, 1000)}
                    >
                      + ₹1,000
                    </button>
                    <button
                      type="button"
                      className="btn btn-mint btn-sm"
                      onClick={() => updateGoalDeposit(g.id, 5000)}
                    >
                      + ₹5,000
                    </button>
                    {g.savedAmount > 0 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => updateGoalDeposit(g.id, -500)}
                      >
                        - ₹500
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
