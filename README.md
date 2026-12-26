# PocketSaathi 2.0 — Living Money Lab

**PocketSaathi 2.0** is an interactive, beginner-friendly, multilingual financial education and simulation platform built with **React + Vite + Recharts + Lucide Icons**.

Core learning loop:
> **User Input → Live JavaScript Formula → Dynamic Chart → Simple Explanation → Financial Confidence**

---

## ✨ What Makes PocketSaathi 2.0 Different
- **Living Money Lab Design**: Tactile harbor-navy, white, lagoon-teal, and fresh-mint workspace with light/dark themes and an elderly-friendly **Large Text** mode.
- **Data Provenance Badges**: Every number is honestly badged (`User Input`, `Hypothetical Estimate`, `Verified Slab Rule`, `User-Provided Rate`, or `Live API Data`).
- **Interactive Beginner Term Chips (`?`)**: Clicking any financial term opens a 5-part beginner guide (definition, real-life Indian example, everyday impact, practical tip, mini-FAQ).
- **Universal Calculator Action Bar**: Every major lab includes `Reset`, `Compare Scenarios`, `Save Scenario` (LocalStorage), `Print Summary`, and `Ask AI About This` (pre-loaded with your exact calculated numbers!).
- **Phased 95-Feature Roadmap**: All 10 categories & 95 planned modules are mapped clearly inside **Quizzes & 95 Roadmap**, showing what is **Live Now (Stage 1)** vs planned for **Stages 2 & 3**.

---

## 🚀 Quick Start (Frontend — No Backend or API Keys Required)

1. Install **Node.js LTS (v20+)** if not already installed.
2. From the project folder:
   ```bash
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173` in your browser.
4. Build for production:
   ```bash
   npm run build
   ```

The entire Stage 1 platform works 100% offline/static using local formulas, LocalStorage, and an honest **Local Knowledge Mode** for PocketSaathi AI and **Offline Editable Reference** for Currency Conversion.

---

## 🔐 Optional Live Backend Proxy (Gemini AI + ExchangeRate-API)

Never expose private API keys in frontend JavaScript or commit `.env` files to Git.

1. Copy `.env.example` to `server/.env` and add your keys:
   ```env
   GEMINI_API_KEY=your_actual_gemini_api_key
   EXCHANGE_RATE_API_KEY=your_actual_exchange_rate_api_key
   ```
2. Install & start the backend proxy:
   ```bash
   cd server
   npm install
   npm start
   ```
3. Endpoints exposed on `http://localhost:8787`:
   - `GET /api/health`
   - `POST /api/ai/chat` (official `@google/genai` SDK)
   - `GET /api/currency/latest?base=INR` (ExchangeRate-API via `Authorization: Bearer`)
   - `GET /api/currency/convert?from=INR&to=USD&amount=1000`

Vite proxies `/api/*` requests automatically during `npm run dev`.

---

## 🌍 Stage 1 Live Modules
1. **Home Dashboard** — Synced KPI snapshots, 10-second savings experiment, smart recommendations, staged roadmap meter.
2. **Banking & Services** — Account types guide, smart UPI/IMPS/NEFT/RTGS finder, banking charges estimator, safety checklist.
3. **Savings & Budgeting Lab** — Monthly budget sliders, 50/30/20 chart, emergency fund planner, FD & RD calculators, comparison mode.
4. **Investment Studio** — SIP + lump sum compound growth, Simple vs Compound chart, risk presets, asset class guides.
5. **Loans & Credit Lab** — Personal/Education/Home/Vehicle presets, reducing-balance EMI, prepayment savings simulator, CIBIL explorer, amortization table, Option A vs B comparison.
6. **Tax & Gov Services** — FY 2025–26 & FY 2024–25 Old vs New Regime estimator, GST calculator, 6 step-by-step utility bill guides.
7. **Inflation & Economy** — Future cost & purchasing power charts, Low/Moderate/High/Extreme hypothetical scenarios, Repo Rate & GDP explainers.
8. **Currency Converter** — 10 currencies, backend proxy integration with caching, editable offline estimates, rate sensitivity chart.
9. **Money Life Simulator** — 5 virtual-money personas with branching decisions & live balance timeline chart.
10. **Fraud & Safety Center** — Interactive 6-scenario scam detector, 8 fraud rules, 1930 helpline banner.
11. **Learning, Quizzes & 95 Roadmap** — 6 topic quizzes with XP + searchable/filterable 95-module tracker.
12. **Language & Settings** — Full UI language switching (**English, Telugu, Tamil, Hindi**), Light/Dark theme, Large text toggle, Local Profile & Saved Scenarios manager.
13. **PocketSaathi AI Assistant** — Floating calculator-aware chat drawer with safety guardrails.

---

## 🛡 Financial Safety Notes
- Local profile login is stored only in browser `localStorage` and **never** asks for banking passwords, PINs, OTPs, or card details.
- Investment & inflation outputs are clearly labeled as **hypothetical educational illustrations**, not guaranteed returns or live government statistics.
- Offline currency rates are labeled **Offline Editable Reference (Not Live)**.
