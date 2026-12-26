import React, { useState } from 'react';
import {
  Wrench,
  Users,
  Percent,
  Gem,
  RotateCcw,
} from 'lucide-react';
import { formatINR } from '../utils/financeMath.js';
import { SliderField } from '../components/SharedUI.jsx';
import { useApp } from '../context/AppContext.jsx';

export function QuickToolsHub() {
  const { addXP, showToast } = useApp();
  const [tool, setTool] = useState('split'); // 'split' | 'discount' | 'gold'

  // Bill Splitter state
  const [billAmount, setBillAmount] = useState(2400);
  const [peopleCount, setPeopleCount] = useState(4);
  const [tipPct, setTipPct] = useState(10);

  // Discount Checker state
  const [mrp, setMrp] = useState(2500);
  const [discountPct, setDiscountPct] = useState(25);
  const [extraPct, setExtraPct] = useState(0);

  // Gold Jewellery Estimator state
  const [goldWeight, setGoldWeight] = useState(8);
  const [goldRatePerGram, setGoldRatePerGram] = useState(7400);
  const [makingPct, setMakingPct] = useState(12);

  // Bill Splitter calculations
  const tipAmount = (billAmount * tipPct) / 100;
  const totalWithTip = billAmount + tipAmount;
  const perPerson = peopleCount > 0 ? totalWithTip / peopleCount : 0;

  // Discount calculations
  const afterFirst = mrp * (1 - discountPct / 100);
  const finalPrice = afterFirst * (1 - extraPct / 100);
  const totalSaved = Math.max(0, mrp - finalPrice);
  const effectivePct = mrp > 0 ? (totalSaved / mrp) * 100 : 0;

  // Gold Jewellery calculations
  const goldValue = goldWeight * goldRatePerGram;
  const makingCharges = (goldValue * makingPct) / 100;
  const goldSubtotal = goldValue + makingCharges;
  const goldGst = goldSubtotal * 0.03; // Standard 3% GST on gold jewellery
  const goldTotal = goldSubtotal + goldGst;

  const rewardTry = (label) => {
    addXP(5);
    showToast(`${label} reset (+5 XP practice!)`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header Switcher */}
      <section className="card anim-fade-up" style={{ padding: 14 }}>
        <div className="learning-tab-bar" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'split'}
            className={`learning-tab ${tool === 'split' ? 'active' : ''}`}
            onClick={() => setTool('split')}
          >
            <Users size={17} />
            <span>Bill Splitter</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'discount'}
            className={`learning-tab ${tool === 'discount' ? 'active' : ''}`}
            onClick={() => setTool('discount')}
          >
            <Percent size={17} />
            <span>Discount Checker</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tool === 'gold'}
            className={`learning-tab ${tool === 'gold' ? 'active' : ''}`}
            onClick={() => setTool('gold')}
          >
            <Gem size={17} />
            <span>Gold Bill Estimator</span>
          </button>
        </div>
      </section>

      {/* TOOL 1: BILL SPLITTER */}
      {tool === 'split' && (
        <section className="calc-layout anim-fade-up">
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  <Users size={19} color="var(--teal)" /> Easy Bill Splitter
                </h2>
                <p className="card-subtitle">Split rent, food, or trip costs evenly in seconds.</p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setBillAmount(2400);
                  setPeopleCount(4);
                  setTipPct(10);
                  rewardTry('Bill Splitter');
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            <SliderField
              label="Total Bill Amount"
              value={billAmount}
              min={100}
              max={50000}
              step={50}
              prefix="₹"
              onChange={setBillAmount}
              formatMin="₹100"
              formatMax="₹50k"
            />
            <SliderField
              label="Number of People"
              value={peopleCount}
              min={1}
              max={20}
              step={1}
              onChange={setPeopleCount}
            />
            <SliderField
              label="Tip / Service Charge"
              value={tipPct}
              min={0}
              max={25}
              step={1}
              suffix="%"
              onChange={setTipPct}
            />
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid-3" style={{ gap: 10 }}>
              <div className="stat-card accent-teal">
                <span className="stat-label">Each Person Pays</span>
                <span className="stat-value tabular">{formatINR(perPerson)}</span>
              </div>
              <div className="stat-card accent-amber">
                <span className="stat-label">Tip Added</span>
                <span className="stat-value tabular">{formatINR(tipAmount)}</span>
              </div>
              <div className="stat-card accent-green">
                <span className="stat-label">Final Total</span>
                <span className="stat-value tabular">{formatINR(totalWithTip)}</span>
              </div>
            </div>

            <div className="explain-box interactive-text-pulse">
              <div className="explain-title">Simple Result</div>
              Splitting <strong>{formatINR(billAmount)}</strong> plus <strong>{tipPct}%</strong> tip among{' '}
              <strong>{peopleCount}</strong> people means everyone pays exactly{' '}
              <strong>{formatINR(perPerson)}</strong>.
            </div>
          </div>
        </section>
      )}

      {/* TOOL 2: DISCOUNT & SALE CHECKER */}
      {tool === 'discount' && (
        <section className="calc-layout anim-fade-up">
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  <Percent size={19} color="var(--green)" /> Discount &amp; Sale Checker
                </h2>
                <p className="card-subtitle">Check real savings during festive or online sales.</p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  setMrp(2500);
                  setDiscountPct(25);
                  setExtraPct(0);
                  rewardTry('Discount Checker');
                }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>

            <SliderField
              label="Original Price (MRP)"
              value={mrp}
              min={100}
              max={100000}
              step={100}
              prefix="₹"
              onChange={setMrp}
              formatMin="₹100"
              formatMax="₹1L"
            />
            <SliderField
              label="Store Discount"
              value={discountPct}
              min={0}
              max={80}
              step={1}
              suffix="%"
              onChange={setDiscountPct}
            />
            <SliderField
              label="Extra Coupon Discount"
              value={extraPct}
              min={0}
              max={40}
              step={1}
              suffix="%"
              onChange={setExtraPct}
            />
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid-3" style={{ gap: 10 }}>
              <div className="stat-card accent-teal">
                <span className="stat-label">You Pay</span>
                <span className="stat-value tabular">{formatINR(finalPrice)}</span>
              </div>
              <div className="stat-card accent-green">
                <span className="stat-label">Money Saved</span>
                <span className="stat-value tabular">{formatINR(totalSaved)}</span>
              </div>
              <div className="stat-card accent-amber">
                <span className="stat-label">True Discount</span>
                <span className="stat-value tabular">{effectivePct.toFixed(1)}%</span>
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 6 }}>
                <strong>Price vs Savings Visual</strong>
                <span>{effectivePct.toFixed(1)}% Off</span>
              </div>
              <div className="progress-track" style={{ height: 14 }}>
                <div
                  className="progress-fill"
                  style={{ width: `${Math.max(4, 100 - effectivePct)}%` }}
                />
              </div>
            </div>

            <div className="explain-box interactive-text-pulse">
              <div className="explain-title">Smart Shopping Tip</div>
              Remember: <strong>30% + 10% extra</strong> does NOT equal 40% off — it equals{' '}
              <strong>37% off</strong> because the extra coupon applies on the already-discounted price!
            </div>
          </div>
        </section>
      )}

      {/* TOOL 3: GOLD JEWELLERY BILL ESTIMATOR */}
      {tool === 'gold' && (
        <section className="calc-layout anim-fade-up">
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">
                  <Gem size={19} color="var(--amber)" /> Gold Jewellery Bill Estimator
                </h2>
                <p className="card-subtitle">Check making charges &amp; 3% GST before buying gold.</p>
              </div>
              <span className="badge badge-amber">3% GST</span>
            </div>

            <SliderField
              label="Gold Weight (Grams)"
              value={goldWeight}
              min={1}
              max={100}
              step={1}
              suffix="g"
              onChange={setGoldWeight}
            />
            <SliderField
              label="Gold Rate (per gram)"
              value={goldRatePerGram}
              min={4000}
              max={15000}
              step={100}
              prefix="₹"
              onChange={setGoldRatePerGram}
              formatMin="₹4k"
              formatMax="₹15k"
            />
            <SliderField
              label="Making Charges"
              value={makingPct}
              min={0}
              max={25}
              step={1}
              suffix="%"
              onChange={setMakingPct}
            />
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="grid-2" style={{ gap: 10 }}>
              <div className="stat-card accent-amber">
                <span className="stat-label">Pure Gold Value</span>
                <span className="stat-value tabular">{formatINR(goldValue)}</span>
              </div>
              <div className="stat-card accent-coral">
                <span className="stat-label">Making Charges</span>
                <span className="stat-value tabular">{formatINR(makingCharges)}</span>
              </div>
              <div className="stat-card accent-navy">
                <span className="stat-label">GST (3%)</span>
                <span className="stat-value tabular">{formatINR(goldGst)}</span>
              </div>
              <div className="stat-card accent-green">
                <span className="stat-label">Final Jewellery Bill</span>
                <span className="stat-value tabular">{formatINR(goldTotal)}</span>
              </div>
            </div>

            <div className="explain-box interactive-text-pulse">
              <div className="explain-title">Family Gold Tip</div>
              Always check the <strong>BIS Hallmark HUID</strong> code and compare making charges between shops. Lower making charges save thousands on weddings &amp; festivals!
            </div>
          </div>
        </section>
      )}

      <div className="notice-box anim-fade-up">
        <Wrench size={17} color="var(--teal-dark)" style={{ flexShrink: 0 }} />
        <span>
          All everyday calculators update live as you slide or type — try moving any slider to feel the instant math!
        </span>
      </div>
    </div>
  );
}
