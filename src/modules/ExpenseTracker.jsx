import React, { useState, useMemo } from 'react';
import {
  Wallet,
  Plus,
  Trash2,
  Download,
  TrendingUp,
  TrendingDown,
  Search,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../context/AppContext.jsx';
import { formatINR } from '../utils/financeMath.js';
import { ChartTooltip } from '../components/SharedUI.jsx';
import { PocketSaathiLogo } from '../components/BrandLogo.jsx';

const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Education',
  'Shopping',
  'Health',
  'Entertainment',
  'Other',
];

const INCOME_CATEGORIES = [
  'Allowance / Salary',
  'Part-Time / Freelance',
  'Scholarship',
  'Bonus / Gift',
  'Other',
];

const PIE_COLORS = ['#0d9488', '#0b2545', '#16a34a', '#d97706', '#0284c7', '#dc2626', '#7c3aed', '#64748b'];

export function ExpenseTracker() {
  const { state, addExpense, deleteExpense, openAIWithPrompt, showToast } = useApp();
  const entries = state.expenses || [];

  const [type, setType] = useState('expense');
  const [category, setCategory] = useState('Food');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [search, setSearch] = useState('');
  const [formError, setFormError] = useState('');

  const switchType = (nextType) => {
    setType(nextType);
    setCategory(nextType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]);
  };

  const summary = useMemo(() => {
    let income = 0;
    let spent = 0;
    const byCat = {};

    for (const e of entries) {
      const amt = Number(e.amount) || 0;
      if (e.type === 'income') {
        income += amt;
      } else {
        spent += amt;
        byCat[e.category] = (byCat[e.category] || 0) + amt;
      }
    }

    const pieData = Object.entries(byCat)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    return {
      income,
      spent,
      balance: income - spent,
      topCategory: pieData[0] || null,
      pieData,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    return entries.filter((e) => {
      const matchesType = filterType === 'all' || e.type === filterType;
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        e.category.toLowerCase().includes(q) ||
        (e.note || '').toLowerCase().includes(q) ||
        String(e.date).includes(q);
      return matchesType && matchesSearch;
    });
  }, [entries, filterType, search]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');
    const numAmt = Number(amount);
    if (!Number.isFinite(numAmt) || numAmt <= 0) {
      setFormError('Please enter a valid amount greater than ₹0.');
      return;
    }
    addExpense({ type, category, amount: numAmt, date, note });
    setAmount('');
    setNote('');
  };

  const exportCSV = () => {
    if (entries.length === 0) {
      showToast('No entries to export yet.');
      return;
    }
    const header = ['Date', 'Type', 'Category', 'Amount (INR)', 'Note'];
    const rows = entries.map((e) => [
      e.date,
      e.type,
      `"${String(e.category).replace(/"/g, '""')}"`,
      e.amount,
      `"${String(e.note || '').replace(/"/g, '""')}"`,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pocketsaathi-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported CSV report!');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Summary KPIs */}
      <section className="grid-4">
        <div className="stat-card accent-green">
          <span className="stat-label">
            <span>Total Income</span>
            <TrendingUp size={15} color="var(--green)" />
          </span>
          <span className="stat-value">{formatINR(summary.income)}</span>
          <span className="stat-hint">Logged inflows</span>
        </div>

        <div className="stat-card accent-coral">
          <span className="stat-label">
            <span>Total Spent</span>
            <TrendingDown size={15} color="var(--coral)" />
          </span>
          <span className="stat-value">{formatINR(summary.spent)}</span>
          <span className="stat-hint">Logged expenses</span>
        </div>

        <div className="stat-card accent-teal">
          <span className="stat-label">
            <span>Net Balance</span>
            <Wallet size={15} color="var(--teal)" />
          </span>
          <span className="stat-value" style={{ color: summary.balance < 0 ? 'var(--coral)' : undefined }}>
            {formatINR(summary.balance)}
          </span>
          <span className="stat-hint">Income minus expenses</span>
        </div>

        <div className="stat-card accent-amber">
          <span className="stat-label">
            <span>Top Category</span>
            <PocketSaathiLogo size={18} inline />
          </span>
          <span className="stat-value" style={{ fontSize: '1.15rem' }}>
            {summary.topCategory ? summary.topCategory.name : '—'}
          </span>
          <span className="stat-hint">
            {summary.topCategory ? formatINR(summary.topCategory.value) : 'No expenses yet'}
          </span>
        </div>
      </section>

      {/* Form + Pie Chart */}
      <section className="calc-layout">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">
                <Plus size={18} color="var(--teal)" /> Add Entry
              </h2>
              <p className="card-subtitle">Track daily income and expenses to build mindful habits.</p>
            </div>
            <span className="badge badge-teal">+5 XP</span>
          </div>

          <div className="tabs" style={{ marginBottom: 14 }}>
            <button
              type="button"
              className={`tab-btn ${type === 'expense' ? 'active' : ''}`}
              onClick={() => switchType('expense')}
            >
              Expense
            </button>
            <button
              type="button"
              className={`tab-btn ${type === 'income' ? 'active' : ''}`}
              onClick={() => switchType('income')}
            >
              Income
            </button>
          </div>

          {formError && (
            <div className="auth-alert error" role="alert" style={{ marginBottom: 12 }}>
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label className="field-label" htmlFor="exp-cat">Category</label>
              <select
                id="exp-cat"
                className="select-input"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {(type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="grid-2" style={{ gap: 12 }}>
              <div className="field">
                <label className="field-label" htmlFor="exp-amount">Amount (₹)</label>
                <input
                  id="exp-amount"
                  type="number"
                  min="1"
                  step="any"
                  className="text-input tabular"
                  placeholder="e.g., 250"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="exp-date">Date</label>
                <input
                  id="exp-date"
                  type="date"
                  className="text-input"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="exp-note">Note (Optional)</label>
              <input
                id="exp-note"
                type="text"
                className="text-input"
                placeholder="e.g., Lunch with friends, bus pass"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              <Plus size={16} /> Log {type === 'income' ? 'Income' : 'Expense'}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Spending Breakdown by Category</h2>
              <p className="card-subtitle">Spot where most of your money goes right away.</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() =>
                openAIWithPrompt(
                  `My tracked income is ${formatINR(summary.income)}, total expenses are ${formatINR(summary.spent)}, and my biggest spending category is ${summary.topCategory ? `${summary.topCategory.name} (${formatINR(summary.topCategory.value)})` : 'none yet'}. Give me 3 practical tips.`
                )
              }
            >
              <PocketSaathiLogo size={16} inline /> Ask AI
            </button>
          </div>

          {summary.pieData.length === 0 ? (
            <div className="explain-box">
              Log an expense entry on the left to see your live spending breakdown chart!
            </div>
          ) : (
            <div className="chart-box-sm" style={{ height: 290 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={summary.pieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={100}
                    paddingAngle={3}
                  >
                    {summary.pieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTooltip formatter={(v) => formatINR(v)} />} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      {/* Ledger Table */}
      <section className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Transaction Log ({filteredEntries.length})</h2>
            <p className="card-subtitle">Private to your account and stored locally in this browser.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={exportCSV}>
            <Download size={14} /> Export CSV
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 14, alignItems: 'center' }}>
          <div className="tabs">
            {['all', 'expense', 'income'].map((ft) => (
              <button
                key={ft}
                type="button"
                className={`tab-btn ${filterType === ft ? 'active' : ''}`}
                onClick={() => setFilterType(ft)}
              >
                {ft === 'all' ? 'All' : ft === 'income' ? 'Income' : 'Expenses'}
              </button>
            ))}
          </div>
          <div className="auth-input-wrap" style={{ flex: '1 1 200px', maxWidth: 320 }}>
            <Search size={15} className="auth-input-icon" />
            <input
              type="text"
              className="auth-input"
              style={{ padding: '7px 10px 7px 34px' }}
              placeholder="Search category, note, or date..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {filteredEntries.length === 0 ? (
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            No matching transactions found.
          </p>
        ) : (
          <div className="expense-list">
            {filteredEntries.map((item) => (
              <div key={item.id} className="expense-row">
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span className={`badge badge-${item.type === 'income' ? 'green' : 'coral'}`}>
                      {item.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                    <strong style={{ fontSize: '0.92rem' }}>{item.category}</strong>
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{item.date}</span>
                  </div>
                  {item.note && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 3 }}>
                      {item.note}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <strong
                    className="tabular"
                    style={{
                      fontSize: '0.98rem',
                      color: item.type === 'income' ? 'var(--green)' : 'var(--coral)',
                    }}
                  >
                    {item.type === 'income' ? '+' : '-'} {formatINR(item.amount)}
                  </strong>
                  <button
                    type="button"
                    className="icon-btn"
                    style={{ width: 32, height: 32 }}
                    onClick={() => deleteExpense(item.id)}
                    aria-label="Delete entry"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
