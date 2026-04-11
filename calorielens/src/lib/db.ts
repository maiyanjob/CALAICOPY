import { endOfDay, startOfDay } from 'date-fns';
import { v4 as uuidv4 } from 'uuid';
import { DailySummary, FoodLog, SessionUser, UserProfile } from '../types';

const ACCOUNTS_KEY = 'aircal_accounts';
const SESSION_KEY = 'aircal_session_user';
const LEGACY_DB_KEY = 'calorie_lens_logs';

function logsKey(userId: string) {
  return `aircal_logs_${userId}`;
}

function parseJSON<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;

  try {
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error('Failed to parse local storage payload', error);
    return fallback;
  }
}

function toSessionUser(user: UserProfile): SessionUser {
  const { password: _password, ...sessionUser } = user;
  return sessionUser;
}

function getAccounts(): UserProfile[] {
  return parseJSON<UserProfile[]>(localStorage.getItem(ACCOUNTS_KEY), []);
}

function saveAccounts(accounts: UserProfile[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function getRequiredSession(): SessionUser {
  const user = db.getSessionUser();
  if (!user) {
    throw new Error('No active AirCal session.');
  }
  return user;
}

function migrateLegacyLogs(userId: string) {
  const currentKey = logsKey(userId);
  if (localStorage.getItem(currentKey)) return;

  const legacy = localStorage.getItem(LEGACY_DB_KEY);
  if (legacy) {
    localStorage.setItem(currentKey, legacy);
  }
}

export const db = {
  getSessionUser(): SessionUser | null {
    return parseJSON<SessionUser | null>(localStorage.getItem(SESSION_KEY), null);
  },

  register(input: {
    email: string;
    password: string;
    name: string;
  }): SessionUser {
    const normalizedEmail = input.email.trim().toLowerCase();
    const accounts = getAccounts();

    if (accounts.some((account) => account.email.toLowerCase() === normalizedEmail)) {
      throw new Error('An account with that email already exists.');
    }

    const user: UserProfile = {
      id: uuidv4(),
      email: normalizedEmail,
      password: input.password,
      name: input.name.trim(),
      targets: {
        calories: 2100,
        protein: 160,
        carbs: 190,
        fat: 70,
      },
    };

    saveAccounts([...accounts, user]);
    const sessionUser = toSessionUser(user);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  login(input: { email: string; password: string }): SessionUser {
    const normalizedEmail = input.email.trim().toLowerCase();
    const account = getAccounts().find(
      (candidate) => candidate.email.toLowerCase() === normalizedEmail && candidate.password === input.password,
    );

    if (!account) {
      throw new Error('Invalid email or password.');
    }

    migrateLegacyLogs(account.id);
    const sessionUser = toSessionUser(account);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
  },

  updateProfile(updates: Partial<Omit<UserProfile, 'id' | 'email' | 'password'>>) {
    const currentUser = getRequiredSession();
    const accounts = getAccounts();
    const nextAccounts = accounts.map((account) =>
      account.id === currentUser.id
        ? {
            ...account,
            ...updates,
            targets: {
              ...account.targets,
              ...updates.targets,
            },
          }
        : account,
    );

    saveAccounts(nextAccounts);
    const updated = nextAccounts.find((account) => account.id === currentUser.id);
    if (!updated) {
      throw new Error('Unable to update profile.');
    }

    const sessionUser = toSessionUser(updated);
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  },

  getLogs(userId = getRequiredSession().id): FoodLog[] {
    migrateLegacyLogs(userId);
    return parseJSON<FoodLog[]>(localStorage.getItem(logsKey(userId)), []);
  },

  saveLogs(logs: FoodLog[], userId = getRequiredSession().id) {
    localStorage.setItem(logsKey(userId), JSON.stringify(logs));
  },

  addLog(log: Omit<FoodLog, 'id'>, userId = getRequiredSession().id): FoodLog {
    const newLog: FoodLog = {
      ...log,
      id: uuidv4(),
    };
    const logs = db.getLogs(userId);
    db.saveLogs([...logs, newLog], userId);
    return newLog;
  },

  updateLog(id: string, updates: Partial<Omit<FoodLog, 'id'>>, userId = getRequiredSession().id): FoodLog {
    let updatedLog: FoodLog | null = null;
    const logs = db.getLogs(userId).map((log) => {
      if (log.id !== id) return log;
      updatedLog = { ...log, ...updates };
      return updatedLog;
    });

    if (!updatedLog) {
      throw new Error('Log not found.');
    }

    db.saveLogs(logs, userId);
    return updatedLog;
  },

  deleteLog(id: string, userId = getRequiredSession().id) {
    const logs = db.getLogs(userId);
    db.saveLogs(
      logs.filter((log) => log.id !== id),
      userId,
    );
  },

  getDailySummary(date: Date = new Date(), userId = getRequiredSession().id): DailySummary {
    const logs = db.getLogs(userId);
    const start = startOfDay(date).getTime();
    const end = endOfDay(date).getTime();
    const dailyLogs = logs.filter((log) => log.timestamp >= start && log.timestamp <= end);

    return dailyLogs.reduce<DailySummary>(
      (acc, log) => ({
        calories: acc.calories + log.calories,
        protein: acc.protein + log.protein,
        carbs: acc.carbs + log.carbs,
        fat: acc.fat + log.fat,
        logs: [...acc.logs, log],
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0, logs: [] },
    );
  },
};
