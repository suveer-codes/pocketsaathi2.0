import React, { useState } from 'react';
import {
  LayoutDashboard,
  Landmark,
  PiggyBank,
  TrendingUp,
  CreditCard,
  Receipt,
  Flame,
  ArrowLeftRight,
  Target,
  Wallet,
  Gamepad2,
  ShieldAlert,
  GraduationCap,
  Settings,
  ArrowRight,
  Volume2,
  Wrench,
  Building2,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { PocketSaathiLogo } from '../components/BrandLogo.jsx';
import { playFeatureLaunchSound } from '../services/soundFX.js';

const FEATURE_CARDS = [
  {
    id: 'home',
    title: 'Home Dashboard',
    meaning: 'Your main control screen showing live savings, EMI, readiness score, daily tips, and growth graphs in one place.',
    tag: 'Overview & Graphs',
    icon: LayoutDashboard,
    accent: '#0d9488',
    bgTint: 'rgba(13, 148, 136, 0.14)',
  },
  {
    id: 'savings',
    title: 'Savings & Budgeting',
    meaning: 'Plan your monthly income and expenses using the 50/30/20 rule, emergency fund planner, and FD / RD calculators.',
    tag: 'Plan Money',
    icon: PiggyBank,
    accent: '#16a34a',
    bgTint: 'rgba(22, 163, 74, 0.14)',
  },
  {
    id: 'loans',
    title: 'Loans & Credit',
    meaning: 'Calculate your exact monthly EMI, total interest, prepayment savings, and understand CIBIL credit scores before borrowing.',
    tag: 'Borrow Smart',
    icon: CreditCard,
    accent: '#d97706',
    bgTint: 'rgba(217, 119, 6, 0.14)',
  },
  {
    id: 'investments',
    title: 'Investment Studio',
    meaning: 'See how SIPs and compound interest grow your money over time compared to simple interest across risk levels.',
    tag: 'Grow Wealth',
    icon: TrendingUp,
    accent: '#2563eb',
    bgTint: 'rgba(37, 99, 235, 0.14)',
  },
  {
    id: 'banking',
    title: 'Banking & Services',
    meaning: 'Understand zero-balance BSBD accounts, UPI / IMPS / NEFT / RTGS transfers, bank charges, and digital banking safety.',
    tag: 'Daily Banking',
    icon: Landmark,
    accent: '#4f46e5',
    bgTint: 'rgba(79, 70, 229, 0.14)',
  },
  {
    id: 'tax',
    title: 'Tax & Gov Services',
    meaning: 'Compare Old vs New income tax regimes, split GST into CGST/SGST, and learn safe ways to pay utility & govt bills.',
    tag: 'Taxes & Bills',
    icon: Receipt,
    accent: '#7c3aed',
    bgTint: 'rgba(124, 58, 237, 0.14)',
  },
  {
    id: 'inflation',
    title: 'Inflation & Economy',
    meaning: 'Discover how rising prices reduce buying power over time and learn what Repo Rate & GDP mean in everyday life.',
    tag: 'Price Power',
    icon: Flame,
    accent: '#ea580c',
    bgTint: 'rgba(234, 88, 12, 0.14)',
  },
  {
    id: 'currency',
    title: 'Currency Converter',
    meaning: 'Convert between 10 global currencies using live backend rates (when connected) or editable offline reference rates.',
    tag: 'Global Money',
    icon: ArrowLeftRight,
    accent: '#0891b2',
    bgTint: 'rgba(8, 145, 178, 0.14)',
  },
  {
    id: 'goals',
    title: 'Goals Planner',
    meaning: 'Set savings targets like a laptop, college fees, or family trip — log deposits and track your completion month live.',
    tag: 'New Tool',
    icon: Target,
    accent: '#059669',
    bgTint: 'rgba(5, 150, 105, 0.14)',
  },
  {
    id: 'expenses',
    title: 'Expense Tracker',
    meaning: 'Record daily income and spending by category, inspect the pie chart breakdown, and export a CSV report anytime.',
    tag: 'New Tool',
    icon: Wallet,
    accent: '#e11d48',
    bgTint: 'rgba(225, 29, 72, 0.12)',
  },
  {
    id: 'simulator',
    title: 'Money Life Simulator',
    meaning: 'Play real-life money stories using virtual rupees to practice smart decisions with instant feedback and timelines.',
    tag: 'Play & Learn',
    icon: Gamepad2,
    accent: '#9333ea',
    bgTint: 'rgba(147, 51, 234, 0.14)',
  },
  {
    id: 'safety',
    title: 'Fraud & Safety Center',
    meaning: 'Spot fake OTP, UPI QR, and SMS scams before they happen — plus golden rules and the 1930 cybercrime helpline.',
    tag: 'Stay Protected',
    icon: ShieldAlert,
    accent: '#dc2626',
    bgTint: 'rgba(220, 38, 38, 0.14)',
  },
  {
    id: 'learning',
    title: 'Quizzes & 95 Roadmap',
    meaning: 'Take interactive quizzes for XP, follow the 6-step beginner guide, and explore all 95 modules grouped by category.',
    tag: 'Learn & Earn XP',
    icon: GraduationCap,
    accent: '#0284c7',
    bgTint: 'rgba(2, 132, 199, 0.14)',
  },
  {
    id: 'tools',
    title: 'Smart Calculators',
    meaning: 'Use everyday tools: Bill Splitter & Tip, Discount & Sale Price Checker, and Gold Jewellery Bill + GST Estimator.',
    tag: 'New Everyday',
    icon: Wrench,
    accent: '#0f766e',
    bgTint: 'rgba(15, 118, 110, 0.14)',
  },
  {
    id: 'schemes',
    title: 'Govt Schemes',
    meaning: 'Explore safe Indian savings & welfare schemes like PPF, Sukanya Samriddhi, PM Jan Dhan, APY, PMSBY, and KVP.',
    tag: 'New Official',
    icon: Building2,
    accent: '#15803d',
    bgTint: 'rgba(21, 128, 61, 0.14)',
  },
  {
    id: 'settings',
    title: 'Language & Settings',
    meaning: 'Switch between English, Telugu, Tamil, and Hindi, toggle Light/Dark mode, enlarge text, and manage your account.',
    tag: 'Customize',
    icon: Settings,
    accent: '#475569',
    bgTint: 'rgba(71, 85, 105, 0.14)',
  },
];

export function FeaturesHub() {
  const { state, isNewSignup, navigate } = useApp();
  const [launchingId, setLaunchingId] = useState(null);

  const userName = state.profile?.name || 'Learner';

  const handleOpenFeature = (id) => {
    if (launchingId) return;
    setLaunchingId(id);
    playFeatureLaunchSound();
    // Play a quick exciting card launch animation before navigating to the module!
    setTimeout(() => {
      navigate(id, { silent: true });
    }, 320);
  };

  return (
    <div className="features-hub-wrap">
      {/* Hero Greeting Banner */}
      <section className="features-hub-hero anim-fade-up">
        <div className="features-hub-hero-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <PocketSaathiLogo size={54} />
            <div>
              <span className="hero-eyebrow" style={{ marginBottom: 6 }}>
                <Volume2 size={13} /> Interactive Feature Hub • Click any card to launch
              </span>
              <h1 className="features-hub-title">
                {isNewSignup
                  ? `Welcome to PocketSaathi 2.0, ${userName}!`
                  : `Welcome back, ${userName}! Pick what you want to learn first.`}
              </h1>
            </div>
          </div>
        </div>
        <p className="features-hub-sub">
          Every feature below explains clearly <strong>what it means</strong> before you open its interactive calculators and live graphs. Each page has its own color theme and navigation animation!
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
          <button
            type="button"
            className="btn btn-hero-light"
            onClick={() => handleOpenFeature('home')}
          >
            <LayoutDashboard size={16} /> Go to Dashboard &amp; Graphs <ArrowRight size={15} />
          </button>
          <button
            type="button"
            className="btn btn-hero-ghost"
            onClick={() => handleOpenFeature('simulator')}
          >
            <Gamepad2 size={16} /> Try Money Life Simulator
          </button>
        </div>
      </section>

      {/* Feature Cards Grid with Clear Meaning & Launch Animation */}
      <section className="features-hub-grid">
        {FEATURE_CARDS.map((feat, idx) => {
          const Icon = feat.icon;
          const isLaunching = launchingId === feat.id;
          return (
            <button
              key={feat.id}
              type="button"
              className={`feature-launch-card ${isLaunching ? 'launching' : ''}`}
              style={{
                '--fc-accent': feat.accent,
                '--fc-tint': feat.bgTint,
                animationDelay: `${idx * 38}ms`,
              }}
              onClick={() => handleOpenFeature(feat.id)}
            >
              <div className="feature-launch-top">
                <div className="feature-launch-icon">
                  <Icon size={22} />
                </div>
                <span className="feature-launch-tag">{feat.tag}</span>
              </div>

              <div className="feature-launch-title">{feat.title}</div>
              <p className="feature-launch-meaning">{feat.meaning}</p>

              <div className="feature-launch-cta">
                <span>Open Feature</span>
                <ArrowRight size={15} className="feature-launch-arrow" />
              </div>

              <span className="feature-launch-glow" aria-hidden="true" />
            </button>
          );
        })}
      </section>
    </div>
  );
}
