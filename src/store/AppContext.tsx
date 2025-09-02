import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Subject = { id: string; name: string; color: string; value: number };
export type Task = { id: string; text: string; completed: boolean };
export type SessionEvent = { startISO: string; endISO: string; subjectId: string; minutes: number };

type AppState = {
  subjects: Subject[];
  addSubject: (name: string, color: string) => void;
  updateSubject: (id: string, fields: Partial<Subject>) => void;
  removeSubject: (id: string) => void;

  tasks: Task[];
  addTask: (text: string) => void;
  toggleTask: (id: string) => void;
  removeTask: (id: string) => void;

  timerMinutes: number; // work duration
  setTimerMinutes: (minutes: number) => void;

  sessionNumber: number;
  incrementSession: () => void;
  resetSessions: () => void;

  profile: {
    name: string;
    handle: string;
    joinedAt: string; // ISO date
    totalFocusMinutes: number;
    totalXp: number; // cumulative xp
    pronouns: string;
    bio: string;
    streakDays: number;
    lastActiveDate?: string; // YYYY-MM-DD
    weekStartISO?: string; // YYYY-MM-DD (Monday)
    weekMinutes?: number; // minutes logged in current week
    weeklyGoalMinutes: number; // goal minutes for current week
    dailyGoalMinutes: number;
  };
  updateProfile: (fields: Partial<AppState['profile']>) => void;
  checkAndSetHandle: (newHandle: string) => Promise<string | null>;
  addXp: (delta: number) => void; // positive or negative
  minutesToXp: (minutes: number) => number;
  setWeeklyGoal: (hours: number) => void;
  darkMode: boolean;
  toggleDarkMode: () => void;
  resetAll: () => Promise<void>;
  addSessionEvent: (event: SessionEvent) => void;
  sessionEvents: SessionEvent[];
};

const AppContext = createContext<AppState | undefined>(undefined);

const initialSubjects: Subject[] = [
  { id: 'math', name: 'Mathematics', color: '#3b82f6', value: 35 },
  { id: 'physics', name: 'Physics', color: '#22c55e', value: 25 },
  { id: 'chemistry', name: 'Chemistry', color: '#f59e0b', value: 20 },
  { id: 'programming', name: 'Programming', color: '#ef4444', value: 20 },
];

function normalize(values: Subject[]): Subject[] {
  const sum = values.reduce((a, s) => a + s.value, 0) || 1;
  return values.map((s) => ({ ...s, value: Math.round((s.value / sum) * 100) }));
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [subjects, setSubjects] = useState<Subject[]>(() => normalize(initialSubjects));
  const [tasks, setTasks] = useState<Task[]>([]);
  const [timerMinutes, setTimerMinutesState] = useState<number>(25);
  const [sessionNumber, setSessionNumber] = useState<number>(0);
  const [profile, setProfile] = useState<AppState['profile']>({ name: 'Alex Martinez', handle: '@alexstudies', joinedAt: new Date().toISOString(), totalFocusMinutes: 0, totalXp: 0, pronouns: 'he/him', bio: 'Stay focused ✨', streakDays: 3, lastActiveDate: undefined, weekStartISO: undefined, weekMinutes: 0, weeklyGoalMinutes: 2400, dailyGoalMinutes: 60 });
  const [darkMode, setDarkMode] = useState<boolean>(false);
  const [sessionEvents, setSessionEvents] = useState<SessionEvent[]>([]);

  // hydrate from storage
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem('app_state');
        if (raw) {
          const data = JSON.parse(raw);
          if (Array.isArray(data.subjects)) setSubjects(normalize(data.subjects));
          if (Array.isArray(data.tasks)) setTasks(data.tasks);
          if (typeof data.timerMinutes === 'number') setTimerMinutesState(data.timerMinutes);
          if (typeof data.sessionNumber === 'number') setSessionNumber(data.sessionNumber);
          if (data.profile) setProfile({
            name: data.profile.name ?? 'User',
            handle: data.profile.handle ?? '@user',
            joinedAt: data.profile.joinedAt ?? new Date().toISOString(),
            totalFocusMinutes: data.profile.totalFocusMinutes ?? 0,
            totalXp: data.profile.totalXp ?? 0,
            pronouns: data.profile.pronouns ?? 'they/them',
            bio: data.profile.bio ?? '',
            streakDays: data.profile.streakDays ?? 0,
            lastActiveDate: data.profile.lastActiveDate,
            weekStartISO: data.profile.weekStartISO,
            weekMinutes: data.profile.weekMinutes ?? 0,
            weeklyGoalMinutes: data.profile.weeklyGoalMinutes ?? 2400,
            dailyGoalMinutes: data.profile.dailyGoalMinutes ?? 60,
          });
          if (Array.isArray(data.sessionEvents)) setSessionEvents(data.sessionEvents);
          if (typeof data.darkMode === 'boolean') setDarkMode(data.darkMode);
        }
      } catch {}
    })();
  }, []);

  // persist on changes
  useEffect(() => {
    const payload = JSON.stringify({ subjects, tasks, timerMinutes, sessionNumber, profile, darkMode, sessionEvents });
    AsyncStorage.setItem('app_state', payload).catch(() => {});
  }, [subjects, tasks, timerMinutes, sessionNumber, profile, darkMode, sessionEvents]);

  // Daily XP decay: -5 XP per day of inactivity (no sessions recorded)
  useEffect(() => {
    const today = new Date().toISOString().slice(0,10);
    if (profile.lastActiveDate && profile.lastActiveDate !== today) {
      const diffDays = Math.floor((Date.parse(today) - Date.parse(profile.lastActiveDate)) / 86400000);
      if (diffDays > 0) {
        setProfile((p) => ({ ...p, totalXp: Math.max(0, p.totalXp - diffDays * 5) }));
      }
    }
  }, []);

  const addSubject = (name: string, color: string) => {
    setSubjects((prev) => {
      if (prev.length >= 12) return prev;
      const next = normalize([...prev, { id: `${Date.now()}`, name, color, value: 100 / (prev.length + 1) }]);
      return next;
    });
  };

  const updateSubject = (id: string, fields: Partial<Subject>) => {
    setSubjects((prev) => normalize(prev.map((s) => (s.id === id ? { ...s, ...fields } : s))));
  };

  const removeSubject = (id: string) => {
    setSubjects((prev) => normalize(prev.filter((s) => s.id !== id)));
  };

  const addTask = (text: string) => {
    setTasks((prev) => {
      if (!text.trim()) return prev;
      if (prev.length >= 12) return prev;
      return [...prev, { id: `${Date.now()}`, text: text.trim(), completed: false }];
    });
  };

  const toggleTask = (id: string) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const removeTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const setTimerMinutes = (minutes: number) => {
    const clamped = Math.max(15, Math.min(200, Math.round(minutes)));
    setTimerMinutesState(clamped);
  };

  const incrementSession = () => {
    setSessionNumber((n) => n + 1);
    const today = new Date().toISOString().slice(0,10);
    setProfile((p) => {
      let newStreak = p.streakDays;
      if (p.lastActiveDate) {
        const diffDays = Math.floor((Date.parse(today) - Date.parse(p.lastActiveDate)) / 86400000);
        if (diffDays === 1) newStreak = p.streakDays + 1; else if (diffDays > 1) newStreak = 1;
      } else {
        newStreak = 1;
      }
      // weekly aggregation
      const d = new Date();
      const day = d.getDay();
      const mondayOffset = (day + 6) % 7; // 0..6
      const monday = new Date(d); monday.setDate(d.getDate() - mondayOffset);
      const mondayISO = monday.toISOString().slice(0,10);
      const weekStartISO = p.weekStartISO && p.weekStartISO === mondayISO ? p.weekStartISO : mondayISO;
      const weekMinutes = (p.weekStartISO && p.weekStartISO === mondayISO ? (p.weekMinutes ?? 0) : 0) + timerMinutes;
      return { ...p, totalFocusMinutes: (p.totalFocusMinutes ?? 0) + timerMinutes, lastActiveDate: today, streakDays: newStreak, weekStartISO, weekMinutes };
    });
  };
  const resetSessions = () => setSessionNumber(0);

  const updateProfile = (fields: Partial<AppState['profile']>) => {
    setProfile((p) => ({ ...p, ...fields }));
  };

  const minutesToXp = (minutes: number) => {
    // New rule: 15 minutes => +0.05 XP (linear)
    const XP_PER_MINUTE = 0.05 / 15;
    return minutes * XP_PER_MINUTE;
  };

  const addXp = (delta: number) => {
    setProfile((p) => ({ ...p, totalXp: Math.max(0, p.totalXp + delta) }));
  };

  const setWeeklyGoal = (hours: number) => {
    const minutes = Math.max(1, Math.round(hours * 60));
    setProfile((p) => ({ ...p, weeklyGoalMinutes: minutes }));
  };

  const toggleDarkMode = () => setDarkMode((m) => !m);

  const resetAll = async () => {
    try {
      setSubjects([]);
      setTasks([]);
      setTimerMinutesState(25);
      setSessionNumber(0);
      setSessionEvents([]);
      setProfile((p) => ({
        ...p,
        totalFocusMinutes: 0,
        totalXp: 0,
        streakDays: 0,
        lastActiveDate: undefined,
        weekStartISO: undefined,
        weekMinutes: 0,
      }));
      await AsyncStorage.removeItem('app_state');
    } catch {}
  };

  const addSessionEvent = (event: SessionEvent) => {
    setSessionEvents((prev) => [...prev, event]);
  };

  const checkAndSetHandle = async (newHandle: string) => {
    const normalized = newHandle.startsWith('@') ? newHandle : `@${newHandle}`;
    const valid = /^@[a-zA-Z0-9_]{3,20}$/.test(normalized);
    if (!valid) return 'Handle must be 3–20 chars, letters/numbers/underscore only';
    try {
      const raw = await AsyncStorage.getItem('handle_registry');
      const registry: string[] = raw ? JSON.parse(raw) : [];
      const current = profile.handle;
      const taken = registry.includes(normalized) && normalized !== current;
      if (taken) return 'This handle is already taken';
      const next = Array.from(new Set([...registry.filter((h) => h !== current), normalized]));
      await AsyncStorage.setItem('handle_registry', JSON.stringify(next));
      setProfile((p) => ({ ...p, handle: normalized }));
      return null;
    } catch {
      return 'Unexpected error, please try again';
    }
  };

  const value = useMemo<AppState>(() => ({
    subjects,
    addSubject,
    updateSubject,
    removeSubject,
    tasks,
    addTask,
    toggleTask,
    removeTask,
    timerMinutes,
    setTimerMinutes,
    sessionNumber,
    incrementSession,
    resetSessions,
    profile,
    updateProfile,
    checkAndSetHandle,
    addXp,
    minutesToXp,
    setWeeklyGoal,
    darkMode,
    toggleDarkMode,
    resetAll,
    addSessionEvent,
    sessionEvents,
  }), [subjects, tasks, timerMinutes, sessionNumber, profile]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}


