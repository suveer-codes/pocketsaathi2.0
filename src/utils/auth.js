/**
 * Local Account & Session Storage Utility for PocketSaathi 2.0
 *
 * - Stores user learning accounts locally in the browser (never asks for bank PIN/OTP/card info).
 * - Hashes passwords with per-user random salt using Web Crypto SHA-256.
 * - Supports per-user isolated progress data keyed by normalized Gmail address.
 */

const USERS_KEY = 'pocketsaathi_v2_users';
const SESSION_KEY = 'pocketsaathi_v2_session';
const USER_DATA_PREFIX = 'pocketsaathi_v2_data_';

export const GMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export function isValidGmail(email) {
  return GMAIL_REGEX.test(normalizeEmail(email));
}

export function getPasswordStrength(password) {
  const pwd = String(password || '');
  if (!pwd) return { score: 0, label: '', color: 'var(--border)' };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 1) return { score: 1, label: 'Weak', color: 'var(--coral)' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'var(--amber)' };
  if (score === 3 || score === 4) return { score: 3, label: 'Good', color: 'var(--teal)' };
  return { score: 4, label: 'Strong', color: 'var(--green)' };
}

function generateSalt() {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

async function hashPassword(password, salt) {
  const input = `${salt}:${password}:pocketsaathi_v2`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
  }
  // Fallback for non-secure contexts
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return `fb_${(hash >>> 0).toString(16)}`;
}

function readUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getStoredAccountsCount() {
  return Object.keys(readUsers()).length;
}

export function getActiveSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.email) return null;
    const users = readUsers();
    const user = users[normalizeEmail(parsed.email)];
    if (!user) return null;
    return {
      name: user.name,
      email: user.email,
      persona: user.persona || 'Student',
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
      remember: Boolean(parsed.remember),
    };
  } catch {
    return null;
  }
}

function saveSession(email, remember) {
  const payload = JSON.stringify({
    email: normalizeEmail(email),
    remember: Boolean(remember),
    loggedInAt: new Date().toISOString(),
  });
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  if (remember) {
    localStorage.setItem(SESSION_KEY, payload);
  } else {
    sessionStorage.setItem(SESSION_KEY, payload);
  }
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

export function getUserDataStorageKey(email) {
  return `${USER_DATA_PREFIX}${normalizeEmail(email)}`;
}

export async function registerUser({ name, email, password, persona = 'Student', remember = true }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = normalizeEmail(email);

  if (cleanName.length < 2) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (!isValidGmail(cleanEmail)) {
    throw new Error('Please enter a valid Gmail address (e.g., yourname@gmail.com).');
  }
  if (!password || password.length < 6) {
    throw new Error('Password must be at least 6 characters long.');
  }

  const users = readUsers();
  if (users[cleanEmail]) {
    throw new Error('An account with this Gmail already exists. Please log in instead.');
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const now = new Date().toISOString();

  const newUser = {
    name: cleanName,
    email: cleanEmail,
    persona,
    salt,
    passwordHash,
    createdAt: now,
    lastLoginAt: now,
  };

  users[cleanEmail] = newUser;
  writeUsers(users);
  saveSession(cleanEmail, remember);

  return {
    name: newUser.name,
    email: newUser.email,
    persona: newUser.persona,
    createdAt: newUser.createdAt,
    lastLoginAt: newUser.lastLoginAt,
  };
}

export async function loginUser({ email, password, remember = true }) {
  const cleanEmail = normalizeEmail(email);

  if (!isValidGmail(cleanEmail)) {
    throw new Error('Please enter a valid Gmail address (e.g., yourname@gmail.com).');
  }
  if (!password) {
    throw new Error('Please enter your password.');
  }

  const users = readUsers();
  const user = users[cleanEmail];
  if (!user) {
    throw new Error('No account found for this Gmail. Please create an account first.');
  }

  const candidateHash = await hashPassword(password, user.salt);
  if (candidateHash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again or reset your password.');
  }

  user.lastLoginAt = new Date().toISOString();
  users[cleanEmail] = user;
  writeUsers(users);
  saveSession(cleanEmail, remember);

  return {
    name: user.name,
    email: user.email,
    persona: user.persona || 'Student',
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export async function resetLocalPassword({ name, email, newPassword }) {
  const cleanName = String(name || '').trim().toLowerCase();
  const cleanEmail = normalizeEmail(email);

  if (!isValidGmail(cleanEmail)) {
    throw new Error('Please enter your registered Gmail address.');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters long.');
  }

  const users = readUsers();
  const user = users[cleanEmail];
  if (!user) {
    throw new Error('No account found with this Gmail address on this device.');
  }
  if (user.name.trim().toLowerCase() !== cleanName) {
    throw new Error('The name does not match the registered account for this Gmail.');
  }

  const salt = generateSalt();
  user.salt = salt;
  user.passwordHash = await hashPassword(newPassword, salt);
  users[cleanEmail] = user;
  writeUsers(users);
  return true;
}

export function updateUserProfile(email, { name, persona }) {
  const cleanEmail = normalizeEmail(email);
  const users = readUsers();
  const user = users[cleanEmail];
  if (!user) throw new Error('User account not found.');

  const cleanName = String(name || '').trim();
  if (cleanName.length < 2) {
    throw new Error('Name must be at least 2 characters long.');
  }

  user.name = cleanName;
  user.persona = persona || user.persona || 'Student';
  users[cleanEmail] = user;
  writeUsers(users);

  return {
    name: user.name,
    email: user.email,
    persona: user.persona,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

export async function changeUserPassword(email, currentPassword, newPassword) {
  const cleanEmail = normalizeEmail(email);
  const users = readUsers();
  const user = users[cleanEmail];
  if (!user) throw new Error('User account not found.');

  const currentHash = await hashPassword(currentPassword, user.salt);
  if (currentHash !== user.passwordHash) {
    throw new Error('Current password is incorrect.');
  }
  if (!newPassword || newPassword.length < 6) {
    throw new Error('New password must be at least 6 characters long.');
  }

  const newSalt = generateSalt();
  user.salt = newSalt;
  user.passwordHash = await hashPassword(newPassword, newSalt);
  users[cleanEmail] = user;
  writeUsers(users);
  return true;
}
