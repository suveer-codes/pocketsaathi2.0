import React, { useState, useEffect, useRef } from 'react';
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
  Menu,
  X,
  Sun,
  Moon,
  CheckCircle2,
  LogOut,
  Compass,
  Volume2,
  VolumeX,
  LayoutGrid,
  Wrench,
  Building2,
  ArrowLeft,
  ArrowRight,
} from 'lucide-react';
import {
  isSoundEnabled,
  setSoundEnabled,
  playNavSound,
  playHomeReturnSound,
  playSoftClickSound,
  playTabSound,
} from './services/soundFX.js';
import { useApp } from './context/AppContext.jsx';
import { LANGUAGES } from './data/translations.js';
import { HomeDashboard } from './modules/HomeDashboard.jsx';
import { FeaturesHub } from './modules/FeaturesHub.jsx';
import { QuickToolsHub } from './modules/QuickToolsHub.jsx';
import { SchemesCenter } from './modules/SchemesCenter.jsx';
import { BankingHub } from './modules/BankingHub.jsx';
import { SavingsLab } from './modules/SavingsLab.jsx';
import { InvestmentStudio } from './modules/InvestmentStudio.jsx';
import { LoansLab } from './modules/LoansLab.jsx';
import { TaxHub } from './modules/TaxHub.jsx';
import { InflationLab } from './modules/InflationLab.jsx';
import { CurrencyLab } from './modules/CurrencyLab.jsx';
import { GoalsPlanner } from './modules/GoalsPlanner.jsx';
import { ExpenseTracker } from './modules/ExpenseTracker.jsx';
import { MoneyLifeSimulator } from './modules/MoneyLifeSimulator.jsx';
import { SafetyCenter } from './modules/SafetyCenter.jsx';
import { LearningCenter } from './modules/LearningCenter.jsx';
import { SettingsPage } from './modules/SettingsPage.jsx';
import { AIAssistant } from './components/AIAssistant.jsx';
import { TermModal } from './components/TermModal.jsx';
import { ProfileModal } from './components/ProfileModal.jsx';
import { AuthScreen } from './components/AuthScreen.jsx';
import { GuidedTourModal } from './components/GuidedTourModal.jsx';
import { AmbientOrbs, LevelUpOverlay } from './components/InteractiveFX.jsx';
import { PocketSaathiLogo } from './components/BrandLogo.jsx';

export default function App() {
  const {
    state,
    authUser,
    sessionKey,
    t,
    activeRoute,
    navigate,
    setPref,
    setProfileModalOpen,
    setAiOpen,
    logoutAccount,
    toast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());
  const [levelUpShown, setLevelUpShown] = useState(null);
  const [logoBurst, setLogoBurst] = useState(false);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
    if (next) playNavSound();
  };

  // Click the PocketSaathi logo anywhere to play fanfare + burst animation & jump straight to first page
  const handleLogoHome = () => {
    playHomeReturnSound();
    setLogoBurst(true);
    setMobileMenuOpen(false);
    navigate('features', { silent: true });
    setTimeout(() => setLogoBurst(false), 620);
  };

  // Global gentle tactile sound effect when interacting with buttons, tabs, options & text cards inside features
  useEffect(() => {
    if (!authUser) return;
    const onAppClick = (e) => {
      const target = e.target.closest('button, .explain-box, .guide-step-card, .stat-card, .achievement-card, .term-chip');
      if (!target) return;
      if (target.closest('.sidebar-brand-btn')) return; // has dedicated home sound
      if (target.closest('.feature-launch-card')) return; // has dedicated launch sound
      if (target.classList.contains('nav-item')) return; // has dedicated nav sound
      if (target.classList.contains('tab-btn') || target.classList.contains('learning-tab') || target.classList.contains('guide-hub-tab') || target.classList.contains('term-chip')) {
        playTabSound();
      } else {
        playSoftClickSound();
      }
      // Subtle visual ripple pop on text cards inside features
      if (target.classList.contains('explain-box') || target.classList.contains('guide-step-card')) {
        target.classList.remove('text-tap-anim');
        void target.offsetWidth;
        target.classList.add('text-tap-anim');
      }
    };
    document.addEventListener('click', onAppClick);
    return () => document.removeEventListener('click', onAppClick);
  }, [authUser]);
  const currentLevel = Math.floor(state.xp / 100) + 1;
  const prevLevelRef = useRef(currentLevel);

  // Trigger animated level-up celebration when user earns enough XP
  useEffect(() => {
    if (authUser && currentLevel > prevLevelRef.current) {
      setLevelUpShown(currentLevel);
    }
    prevLevelRef.current = currentLevel;
  }, [currentLevel, authUser]);

  // Global keyboard shortcuts for fast navigation (Ctrl+K / Alt+G Guide Me, Alt+A AI, Alt+T Theme)
  useEffect(() => {
    if (!authUser) return;
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setTourOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setTourOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setAiOpen((prev) => !prev);
      } else if (e.altKey && e.key.toLowerCase() === 't') {
        e.preventDefault();
        setPref('theme', state.theme === 'dark' ? 'light' : 'dark');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authUser, setAiOpen, setPref, state.theme]);

  // Require login with Name, Gmail, and Password before accessing the learning platform
  if (!authUser) {
    return (
      <>
        <AmbientOrbs />
        <AuthScreen />
        {toast && (
          <div className="toast" role="status" aria-live="polite">
            <CheckCircle2 size={16} color="#4ADE80" />
            <span>{toast}</span>
          </div>
        )}
      </>
    );
  }

  const navGroups = [
    {
      label: t.navGroups.core,
      items: [
        { id: 'features', label: t.nav.features || 'Explore Features', icon: LayoutGrid, badge: 'Start' },
        { id: 'home', label: t.nav.home, icon: LayoutDashboard },
        { id: 'banking', label: t.nav.banking, icon: Landmark },
        { id: 'savings', label: t.nav.savings, icon: PiggyBank },
        { id: 'investments', label: t.nav.investments, icon: TrendingUp },
        { id: 'loans', label: t.nav.loans, icon: CreditCard },
        { id: 'tax', label: t.nav.tax, icon: Receipt },
        { id: 'inflation', label: t.nav.inflation, icon: Flame },
        { id: 'currency', label: t.nav.currency, icon: ArrowLeftRight },
        { id: 'goals', label: t.nav.goals, icon: Target, badge: 'New' },
        { id: 'expenses', label: t.nav.expenses, icon: Wallet, badge: 'New' },
        { id: 'tools', label: t.nav.tools || 'Smart Calculators', icon: Wrench, badge: 'New' },
        { id: 'schemes', label: t.nav.schemes || 'Govt Schemes', icon: Building2, badge: 'New' },
      ],
    },
    {
      label: t.navGroups.learn,
      items: [
        { id: 'simulator', label: t.nav.simulator, icon: Gamepad2, badge: 'Play' },
        { id: 'safety', label: t.nav.safety, icon: ShieldAlert },
        { id: 'learning', label: t.nav.learning, icon: GraduationCap, badge: '95' },
      ],
    },
    {
      label: t.navGroups.system,
      items: [{ id: 'settings', label: t.nav.settings, icon: Settings }],
    },
  ];

  const handleNav = (id) => {
    navigate(id);
    setMobileMenuOpen(false);
  };

  const level = Math.floor(state.xp / 100) + 1;
  const levelPct = state.xp % 100;

  const renderPage = () => {
    switch (activeRoute) {
      case 'features':
        return <FeaturesHub />;
      case 'banking':
        return <BankingHub />;
      case 'savings':
        return <SavingsLab />;
      case 'investments':
        return <InvestmentStudio />;
      case 'loans':
        return <LoansLab />;
      case 'tax':
        return <TaxHub />;
      case 'inflation':
        return <InflationLab />;
      case 'currency':
        return <CurrencyLab />;
      case 'goals':
        return <GoalsPlanner />;
      case 'expenses':
        return <ExpenseTracker />;
      case 'tools':
        return <QuickToolsHub />;
      case 'schemes':
        return <SchemesCenter />;
      case 'simulator':
        return <MoneyLifeSimulator />;
      case 'safety':
        return <SafetyCenter />;
      case 'learning':
        return <LearningCenter />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <HomeDashboard />;
    }
  };

  const flatNav = navGroups.flatMap((g) => g.items);
  const currentNavIdx = flatNav.findIndex((item) => item.id === activeRoute);
  const prevNavItem = currentNavIdx > 0 ? flatNav[currentNavIdx - 1] : null;
  const nextNavItem = currentNavIdx >= 0 && currentNavIdx < flatNav.length - 1 ? flatNav[currentNavIdx + 1] : null;

  const pageTitle = t.nav[activeRoute] || t.nav.home;
  const initials = (state.profile.name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="app-shell">
      <AmbientOrbs />
      {mobileMenuOpen && (
        <div className="sidebar-backdrop" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Left Navigation Sidebar */}
      <aside className={`sidebar no-print ${mobileMenuOpen ? 'open' : ''}`} aria-label="Main Navigation">
        <div className="sidebar-brand">
          <button
            type="button"
            className={`sidebar-brand-btn ${logoBurst ? 'logo-home-burst' : ''}`}
            onClick={handleLogoHome}
            title="Click to return to the first page (Features Hub)"
            aria-label="Go back to PocketSaathi Features Hub"
          >
            <PocketSaathiLogo size={44} />
            <div style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
              <div className="brand-title">
                PocketSaathi <span className="brand-version">2.0</span>
              </div>
              <div className="brand-sub">{t.brandSub}</div>
            </div>
          </button>
          {mobileMenuOpen && (
            <button
              type="button"
              className="icon-btn"
              style={{ width: 32, height: 32, background: 'rgba(255,255,255,0.1)', color: '#fff', border: 'none' }}
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close Menu"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <nav className="sidebar-scroll">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="sidebar-section-label">{group.label}</div>
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item ${activeRoute === item.id ? 'active' : ''}`}
                    onClick={() => handleNav(item.id)}
                  >
                    <Icon size={17} />
                    <span>{item.label}</span>
                    {item.badge && <span className="nav-badge">{item.badge}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="xp-card">
            <div className="xp-ring">L{level}</div>
            <div className="xp-meta">
              <div className="xp-meta-title">
                {state.profile.name} • {state.xp} XP
              </div>
              <div className="xp-bar">
                <div className="xp-bar-fill" style={{ width: `${levelPct}%` }} />
              </div>
            </div>
            <button
              type="button"
              className="sidebar-logout-btn"
              onClick={logoutAccount}
              title="Log Out"
              aria-label="Log Out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="main-area">
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Navigation Menu"
            >
              <Menu size={20} />
            </button>
            <div className="page-title-wrap">
              <h1 className="topbar-title">{pageTitle}</h1>
              <div className="topbar-sub">
                Input → Live Formula → Dynamic Chart → Simple Explanation
              </div>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm guide-topbar-btn"
              onClick={() => setTourOpen(true)}
              title="Interactive Guide, Glossary & Quick Math (Ctrl+K)"
            >
              <Compass size={16} color="var(--teal)" />
              <span className="guide-btn-label">Guide Me</span>
              <span className="kbd-hint">Ctrl K</span>
            </button>

            <select
              className="lang-select"
              aria-label="Select Language"
              value={state.lang}
              onChange={(e) => setPref('lang', e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>{l.native}</option>
              ))}
            </select>

            <button
              type="button"
              className="icon-btn"
              onClick={toggleSound}
              aria-label={soundOn ? 'Mute Navigation Sounds' : 'Enable Navigation Sounds'}
              title={soundOn ? 'Sound Effects: ON' : 'Sound Effects: OFF'}
            >
              {soundOn ? <Volume2 size={17} color="var(--teal)" /> : <VolumeX size={17} />}
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setPref('theme', state.theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle Light/Dark Theme"
              title="Toggle theme"
            >
              {state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <button
              type="button"
              className="profile-pill"
              onClick={() => setProfileModalOpen(true)}
              title={`${state.profile.name} (${state.profile.email})`}
            >
              <span className="profile-avatar" data-no-translate>{initials}</span>
              <span className="profile-name" data-no-translate>{state.profile.name}</span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={logoutAccount}
              aria-label="Log Out"
              title="Log Out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </header>

        <main className="content-wrap">
          <div key={`${activeRoute}-${sessionKey}`} className="page-enter">
            {renderPage()}
          </div>

          {/* Seamless Bottom Feature Navigation Bar on every sub-page */}
          {activeRoute !== 'features' && (
            <nav className="feature-pager no-print" aria-label="Feature Navigation">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleLogoHome}
              >
                <LayoutGrid size={15} color="var(--teal)" />
                <span>Back to Features</span>
              </button>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {prevNavItem && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => handleNav(prevNavItem.id)}
                  >
                    <ArrowLeft size={14} />
                    <span>{prevNavItem.label}</span>
                  </button>
                )}
                {nextNavItem && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleNav(nextNavItem.id)}
                  >
                    <span>{nextNavItem.label}</span>
                    <ArrowRight size={14} />
                  </button>
                )}
              </div>
            </nav>
          )}
        </main>
      </div>

      {/* Persistent Global Tools */}
      <AIAssistant key={`ai-${sessionKey}`} />
      <TermModal />
      <ProfileModal />
      <GuidedTourModal open={tourOpen} onClose={() => setTourOpen(false)} />
      <LevelUpOverlay
        level={levelUpShown}
        name={state.profile.name}
        onClose={() => setLevelUpShown(null)}
      />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <CheckCircle2 size={16} color="#4ADE80" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
