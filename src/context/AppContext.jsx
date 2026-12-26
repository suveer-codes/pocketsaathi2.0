import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { getT } from '../data/translations.js';
import { applySiteTranslation, startTranslationObserver } from '../services/domTranslator.js';
import { playNavSound } from '../services/soundFX.js';
import {
  getActiveSession,
  clearSession,
  getUserDataStorageKey,
  registerUser,
  loginUser,
  resetLocalPassword,
  updateUserProfile,
  changeUserPassword,
} from '../utils/auth.js';

const PREFS_KEY = 'pocketsaathi_v2_prefs';

const DEFAULT_PREFS = {
  lang: 'en',
  theme: 'light',
  fontSize: 'normal',
};

const DEFAULT_USER_DATA = {
  xp: 0,
  quizScores: {}, // { banking: { score: 2, total: 3 }, ... }
  visitedModules: ['home'],
  savedScenarios: [],
  safetyChecklist: [],
  tipsRead: [],
  goals: [],
  expenses: [],
  streak: {
    count: 1,
    best: 1,
    lastDate: new Date().toISOString().slice(0, 10),
  },
  // Shared live snapshots from calculators (cleared freshly on every new login)
  snapshots: {
    loan: {
      principal: 0,
      rate: 0,
      years: 0,
      emi: 0,
      totalInterest: 0,
      totalPayment: 0,
      interestRatio: 0,
    },
    budget: {
      income: 0,
      totalExpenses: 0,
      monthlySavings: 0,
      savingsRate: 0,
      emergencyTarget: 0,
    },
    investment: {
      initialAmount: 0,
      monthlySIP: 0,
      annualReturn: 0,
      years: 0,
      totalInvested: 0,
      estimatedValue: 0,
    },
    inflation: {
      currentPrice: 0,
      inflationRate: 0,
      years: 0,
      futurePrice: 0,
      purchasingPower: 0,
    },
    tax: {
      financialYear: '2025-26',
      gross: 0,
      newTax: 0,
      oldTax: 0,
    },
  },
};

function getTodayStr() {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function computeNextStreak(prevStreak) {
  const today = getTodayStr();
  const current = prevStreak || { count: 0, best: 0, lastDate: '' };
  if (current.lastDate === today) {
    return current;
  }
  const nextCount = current.lastDate === getYesterdayStr() ? (current.count || 0) + 1 : 1;
  return {
    count: nextCount,
    best: Math.max(nextCount, current.best || 0),
    lastDate: today,
  };
}

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function loadUserData(email) {
  if (!email) return { ...DEFAULT_USER_DATA };
  try {
    const raw = localStorage.getItem(getUserDataStorageKey(email));
    if (!raw) return { ...DEFAULT_USER_DATA, streak: computeNextStreak(null) };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_USER_DATA,
      ...parsed,
      snapshots: { ...DEFAULT_USER_DATA.snapshots, ...(parsed.snapshots || {}) },
      streak: computeNextStreak(parsed.streak),
    };
  } catch {
    return { ...DEFAULT_USER_DATA, streak: computeNextStreak(null) };
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [prefs, setPrefs] = useState(loadPrefs);
  const [authUser, setAuthUser] = useState(() => getActiveSession());
  const [userData, setUserData] = useState(() => loadUserData(getActiveSession()?.email));
  const [isNewSignup, setIsNewSignup] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);

  const [activeRoute, setActiveRoute] = useState('features');
  const [aiOpen, setAiOpen] = useState(false);
  const [aiPrefill, setAiPrefill] = useState('');
  const [activeTermKey, setActiveTermKey] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const langRef = useRef(prefs.lang);
  langRef.current = prefs.lang;

  // Sync theme, font-size, route color theme, and lang attributes to document + run whole-site translator
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    document.documentElement.setAttribute('data-font-size', prefs.fontSize);
    document.documentElement.setAttribute('data-route', authUser ? activeRoute : 'auth');
    document.documentElement.setAttribute('lang', prefs.lang);

    const timer = requestAnimationFrame(() => applySiteTranslation(prefs.lang));
    return () => cancelAnimationFrame(timer);
  }, [prefs.theme, prefs.fontSize, prefs.lang, activeRoute, authUser]);

  // Keep dynamic content (tabs, modals, quizzes, live formulas) translated automatically
  useEffect(() => {
    return startTranslationObserver(() => langRef.current);
  }, []);

  // Persist global prefs
  useEffect(() => {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }, [prefs]);

  // Persist active user's progress separately by Gmail
  useEffect(() => {
    if (!authUser?.email) return;
    try {
      localStorage.setItem(getUserDataStorageKey(authUser.email), JSON.stringify(userData));
    } catch {
      // ignore storage errors
    }
  }, [authUser, userData]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3000);
  }, []);

  const navigate = useCallback((route, options = {}) => {
    if (!options.silent && route !== activeRoute) {
      playNavSound();
    }
    setActiveRoute(route);
    setUserData((prev) => ({
      ...prev,
      visitedModules: prev.visitedModules.includes(route)
        ? prev.visitedModules
        : [...prev.visitedModules, route],
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeRoute]);

  const setPref = useCallback((key, value) => {
    setPrefs((prev) => ({ ...prev, [key]: value }));
  }, []);

  const updateSnapshot = useCallback((moduleKey, data) => {
    setUserData((prev) => ({
      ...prev,
      snapshots: {
        ...prev.snapshots,
        [moduleKey]: data,
      },
    }));
  }, []);

  const saveScenario = useCallback(
    (moduleName, title, summary) => {
      const entry = {
        id: Date.now(),
        module: moduleName,
        title,
        summary,
        savedAt: new Date().toLocaleString('en-IN'),
      };
      setUserData((prev) => ({
        ...prev,
        xp: prev.xp + 10,
        savedScenarios: [entry, ...prev.savedScenarios].slice(0, 25),
      }));
      showToast(`Saved "${title}" (+10 XP)`);
    },
    [showToast]
  );

  const deleteScenario = useCallback((id) => {
    setUserData((prev) => ({
      ...prev,
      savedScenarios: prev.savedScenarios.filter((s) => s.id !== id),
    }));
  }, []);

  const recordQuizScore = useCallback(
    (topicId, score, total) => {
      setUserData((prev) => {
        const gained = score * 20;
        return {
          ...prev,
          xp: prev.xp + gained,
          quizScores: {
            ...prev.quizScores,
            [topicId]: { score, total, updatedAt: new Date().toISOString() },
          },
        };
      });
      showToast(`Quiz saved: ${score}/${total} (+${score * 20} XP)`);
    },
    [showToast]
  );

  const addXP = useCallback((amount) => {
    setUserData((prev) => ({ ...prev, xp: prev.xp + amount }));
  }, []);

  const toggleSafetyCheck = useCallback((itemId) => {
    setUserData((prev) => {
      const exists = prev.safetyChecklist.includes(itemId);
      const next = exists
        ? prev.safetyChecklist.filter((id) => id !== itemId)
        : [...prev.safetyChecklist, itemId];
      return {
        ...prev,
        xp: exists ? prev.xp : prev.xp + 5,
        safetyChecklist: next,
      };
    });
  }, []);

  // Financial Goals Planner actions
  const addGoal = useCallback(
    (goal) => {
      const entry = {
        id: `goal-${Date.now()}`,
        title: goal.title.trim(),
        category: goal.category || 'Savings',
        targetAmount: Number(goal.targetAmount) || 0,
        savedAmount: Number(goal.savedAmount) || 0,
        monthlyContribution: Number(goal.monthlyContribution) || 1000,
        createdAt: new Date().toISOString(),
      };
      setUserData((prev) => ({
        ...prev,
        xp: prev.xp + 15,
        goals: [entry, ...(prev.goals || [])],
      }));
      showToast(`Goal "${entry.title}" created (+15 XP)`);
    },
    [showToast]
  );

  const updateGoalDeposit = useCallback(
    (goalId, deltaAmount) => {
      setUserData((prev) => {
        let hitTarget = false;
        const nextGoals = (prev.goals || []).map((g) => {
          if (g.id !== goalId) return g;
          const prevSaved = g.savedAmount;
          const updated = Math.max(0, prevSaved + deltaAmount);
          if (prevSaved < g.targetAmount && updated >= g.targetAmount) {
            hitTarget = true;
          }
          return { ...g, savedAmount: updated };
        });
        if (hitTarget) {
          showToast('Goal reached! Amazing discipline (+50 XP)');
        }
        return {
          ...prev,
          xp: hitTarget ? prev.xp + 50 : prev.xp + (deltaAmount > 0 ? 5 : 0),
          goals: nextGoals,
        };
      });
    },
    [showToast]
  );

  const deleteGoal = useCallback(
    (goalId) => {
      setUserData((prev) => ({
        ...prev,
        goals: (prev.goals || []).filter((g) => g.id !== goalId),
      }));
      showToast('Goal removed');
    },
    [showToast]
  );

  // Daily Expense Tracker actions
  const addExpense = useCallback(
    (item) => {
      const entry = {
        id: `exp-${Date.now()}`,
        type: item.type === 'income' ? 'income' : 'expense',
        category: item.category || 'Other',
        amount: Math.max(0, Number(item.amount) || 0),
        date: item.date || getTodayStr(),
        note: String(item.note || '').trim(),
      };
      setUserData((prev) => ({
        ...prev,
        xp: prev.xp + 5,
        expenses: [entry, ...(prev.expenses || [])],
      }));
      showToast(`Logged ${entry.type}: ${entry.category} (+5 XP)`);
    },
    [showToast]
  );

  const deleteExpense = useCallback((expenseId) => {
    setUserData((prev) => ({
      ...prev,
      expenses: (prev.expenses || []).filter((e) => e.id !== expenseId),
    }));
  }, []);

  // Daily Money Tip action
  const markTipRead = useCallback(
    (tipId) => {
      setUserData((prev) => {
        if ((prev.tipsRead || []).includes(tipId)) return prev;
        showToast('Daily tip completed (+5 XP)');
        return {
          ...prev,
          xp: prev.xp + 5,
          tipsRead: [...(prev.tipsRead || []), tipId],
        };
      });
    },
    [showToast]
  );

  // Auth actions — every new login/signup starts with freshly cleared inputs!
  const makeFreshData = () => ({
    ...DEFAULT_USER_DATA,
    quizScores: {},
    visitedModules: ['home'],
    savedScenarios: [],
    safetyChecklist: [],
    tipsRead: [],
    goals: [],
    expenses: [],
    streak: {
      count: 1,
      best: 1,
      lastDate: getTodayStr(),
    },
    snapshots: {
      loan: { ...DEFAULT_USER_DATA.snapshots.loan },
      budget: { ...DEFAULT_USER_DATA.snapshots.budget },
      investment: { ...DEFAULT_USER_DATA.snapshots.investment },
      inflation: { ...DEFAULT_USER_DATA.snapshots.inflation },
      tax: { ...DEFAULT_USER_DATA.snapshots.tax },
    },
  });

  const signUpAccount = useCallback(
    async ({ name, email, password, persona, remember }) => {
      const user = await registerUser({ name, email, password, persona, remember });
      const freshData = makeFreshData();
      localStorage.setItem(getUserDataStorageKey(user.email), JSON.stringify(freshData));
      setAuthUser(user);
      setUserData(freshData);
      setSessionKey((k) => k + 1);
      setIsNewSignup(true);
      setActiveRoute('features');
      showToast(`Welcome to PocketSaathi 2.0, ${user.name}!`);
      return user;
    },
    [showToast]
  );

  const loginAccount = useCallback(
    async ({ email, password, remember }) => {
      const user = await loginUser({ email, password, remember });
      const freshData = makeFreshData();
      localStorage.setItem(getUserDataStorageKey(user.email), JSON.stringify(freshData));
      setAuthUser(user);
      setUserData(freshData);
      setSessionKey((k) => k + 1);
      setIsNewSignup(false);
      setActiveRoute('features');
      showToast(`Welcome back, ${user.name}! All inputs cleared for a fresh start.`);
      return user;
    },
    [showToast]
  );

  const resetPasswordAccount = useCallback(async ({ name, email, newPassword }) => {
    return resetLocalPassword({ name, email, newPassword });
  }, []);

  const updateAccountProfile = useCallback(
    ({ name, persona }) => {
      if (!authUser?.email) return;
      const updated = updateUserProfile(authUser.email, { name, persona });
      setAuthUser(updated);
      showToast(`Profile updated for ${updated.name}`);
    },
    [authUser, showToast]
  );

  const changeAccountPassword = useCallback(
    async (currentPassword, newPassword) => {
      if (!authUser?.email) throw new Error('Not signed in.');
      await changeUserPassword(authUser.email, currentPassword, newPassword);
      showToast('Password updated successfully');
    },
    [authUser, showToast]
  );

  const logoutAccount = useCallback(() => {
    if (authUser?.email) {
      localStorage.removeItem(getUserDataStorageKey(authUser.email));
    }
    clearSession();
    setProfileModalOpen(false);
    setAiOpen(false);
    setAiPrefill('');
    setActiveTermKey(null);
    setAuthUser(null);
    setUserData(makeFreshData());
    setSessionKey((k) => k + 1);
    setIsNewSignup(false);
    setActiveRoute('features');
    showToast('Logged out & all session inputs cleared.');
  }, [authUser, showToast]);

  const clearAllLocalData = useCallback(() => {
    if (authUser?.email) {
      localStorage.removeItem(getUserDataStorageKey(authUser.email));
    }
    setUserData({ ...DEFAULT_USER_DATA, streak: computeNextStreak(null) });
    showToast('Your saved progress & scenarios have been reset');
  }, [authUser, showToast]);

  const openAIWithPrompt = useCallback((promptText = '') => {
    setAiPrefill(promptText);
    setAiOpen(true);
  }, []);

  // Combined state object keeping 100% compatibility with all existing modules
  const state = {
    lang: prefs.lang,
    theme: prefs.theme,
    fontSize: prefs.fontSize,
    profile: authUser
      ? {
          name: authUser.name,
          email: authUser.email,
          persona: authUser.persona || 'Student',
          createdAt: authUser.createdAt,
          lastLoginAt: authUser.lastLoginAt,
          isSignedIn: true,
        }
      : {
          name: 'Guest Learner',
          email: '',
          persona: 'Student',
          isSignedIn: false,
        },
    ...userData,
  };

  const t = getT(prefs.lang);

  return (
    <AppContext.Provider
      value={{
        state,
        authUser,
        sessionKey,
        isNewSignup,
        t,
        activeRoute,
        navigate,
        setPref,
        updateSnapshot,
        saveScenario,
        deleteScenario,
        recordQuizScore,
        addXP,
        toggleSafetyCheck,
        addGoal,
        updateGoalDeposit,
        deleteGoal,
        addExpense,
        deleteExpense,
        markTipRead,
        signUpAccount,
        loginAccount,
        resetPasswordAccount,
        updateAccountProfile,
        changeAccountPassword,
        logoutAccount,
        // Legacy aliases kept for compatibility
        signInLocal: (name, persona) => updateAccountProfile({ name, persona }),
        signOutLocal: logoutAccount,
        clearAllLocalData,
        aiOpen,
        setAiOpen,
        aiPrefill,
        setAiPrefill,
        openAIWithPrompt,
        activeTermKey,
        setActiveTermKey,
        profileModalOpen,
        setProfileModalOpen,
        showToast,
        toast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
