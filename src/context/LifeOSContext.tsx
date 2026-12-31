import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import type {
  AuthUser,
  LifeOSState,
  NavSectionId,
  Season,
  SeasonPreference,
  ThemeMode,
} from '../types/lifeos';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';
import { PROFILE } from '../config/profile';
import {
  daysUntilNextOccurrence,
  getISTSnapshot,
  type ISTSnapshot,
} from '../lib/ist';
import {
  exportBackupJSON,
  exportSummaryCSV,
  loadLocalSession,
  loadLocalState,
  loadRemoteState,
  parseAndRestoreBackupJSON,
  saveLocalSession,
  saveLocalState,
  saveRemoteState,
} from '../lib/storage';

export interface ToastItem {
  id: string;
  message: string;
  tone: 'success' | 'info' | 'error';
}

export interface ReminderItem {
  id: string;
  title: string;
  subtitle: string;
  urgency: 'today' | 'soon' | 'info';
  targetSection: NavSectionId;
}

interface LifeOSContextValue {
  state: LifeOSState;
  updateState: (updater: (prev: LifeOSState) => LifeOSState) => void;
  user: AuthUser | null;
  authLoading: boolean;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  enterDemoMode: () => void;
  logout: () => Promise<void>;
  appName: string;
  appSubtitle: string;
  settingsOpen: boolean;
  setSettingsOpen: (v: boolean) => void;
  activeSection: NavSectionId;
  setActiveSection: (s: NavSectionId) => void;
  activeWorkTab: 'jobs' | 'dsa' | 'courses' | 'projects' | 'resume';
  setActiveWorkTab: (t: 'jobs' | 'dsa' | 'courses' | 'projects' | 'resume') => void;
  openResumeSection: () => void;
  selectedDiaryDate: string;
  setSelectedDiaryDate: (d: string) => void;
  jumpToDiaryDate: (dateKey: string) => void;
  ist: ISTSnapshot;
  activeSeason: Season;
  setSeasonPreference: (pref: SeasonPreference) => void;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  remindersOpen: boolean;
  setRemindersOpen: (v: boolean) => void;
  reminders: ReminderItem[];
  notify: (message: string, tone?: ToastItem['tone']) => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  exportJSON: () => Promise<void>;
  exportCSV: () => void;
  importJSON: (file: File) => Promise<void>;
  firebaseAvailable: boolean;
}

const LifeOSContext = createContext<LifeOSContextValue | null>(null);

export const LifeOSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<LifeOSState>(() => loadLocalState());
  const [user, setUser] = useState<AuthUser | null>(() => (isFirebaseConfigured ? null : loadLocalSession()));
  const [authLoading, setAuthLoading] = useState<boolean>(isFirebaseConfigured);
  const [activeSection, setActiveSection] = useState<NavSectionId>('today');
  const [activeWorkTab, setActiveWorkTab] = useState<'jobs' | 'dsa' | 'courses' | 'projects' | 'resume'>('jobs');
  const [ist, setIst] = useState<ISTSnapshot>(() => getISTSnapshot());
  const [selectedDiaryDate, setSelectedDiaryDate] = useState<string>(() => getISTSnapshot().dateKey);
  const [searchOpen, setSearchOpen] = useState(false);
  const [remindersOpen, setRemindersOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const remoteSaveTimer = useRef<number | null>(null);

  // Live IST clock tick every second
  useEffect(() => {
    const id = window.setInterval(() => {
      setIst(getISTSnapshot());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Optional Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const nextUser: AuthUser = {
          uid: fbUser.uid,
          email: fbUser.email || PROFILE.email,
          displayName: fbUser.displayName || PROFILE.greetingName,
          mode: 'firebase',
        };
        setUser(nextUser);
        const remote = await loadRemoteState(fbUser.uid);
        if (remote) {
          setState(remote);
          saveLocalState(remote);
        }
      } else {
        const local = loadLocalSession();
        setUser(local?.mode === 'local' ? local : null);
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  // Apply theme & season attributes to <html>
  const activeSeason: Season =
    state.settings.seasonPreference === 'auto'
      ? ist.autoSeason
      : state.settings.seasonPreference;

  const appName = state.settings.appName?.trim() || PROFILE.appName;
  const appSubtitle = state.settings.appSubtitle?.trim() || PROFILE.appSubtitle;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', state.settings.theme === 'dark');
    root.setAttribute('data-season', activeSeason);
  }, [state.settings.theme, activeSeason]);

  // Dynamic document title synced with app branding
  useEffect(() => {
    document.title = `${appName} — ${PROFILE.name}`;
  }, [appName]);

  // Cmd/Ctrl+K shortcut for global search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setRemindersOpen(false);
        setSettingsOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const notify = useCallback((message: string, tone: ToastItem['tone'] = 'success') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateState = useCallback(
    (updater: (prev: LifeOSState) => LifeOSState) => {
      setState((prev) => {
        const next: LifeOSState = {
          ...updater(prev),
          lastUpdated: new Date().toISOString(),
        };
        saveLocalState(next);
        if (user?.mode === 'firebase' && isFirebaseConfigured) {
          if (remoteSaveTimer.current) window.clearTimeout(remoteSaveTimer.current);
          remoteSaveTimer.current = window.setTimeout(() => {
            saveRemoteState(user.uid, next);
          }, 800);
        }
        return next;
      });
    },
    [user]
  );

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      if (isFirebaseConfigured && auth) {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        setUser({
          uid: cred.user.uid,
          email: cred.user.email || email,
          displayName: cred.user.displayName || 'Kishore',
          mode: 'firebase',
        });
        notify('Signed in successfully');
        return;
      }
      // Clean local account fallback
      const localUser: AuthUser = {
        uid: `local_${email.toLowerCase().trim()}`,
        email: email.trim(),
        displayName: PROFILE.greetingName,
        mode: 'local',
      };
      saveLocalSession(localUser);
      setUser(localUser);
      notify('Signed in locally (offline demo persistence)');
    },
    [notify]
  );

  const registerWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      const displayName = name.trim() || PROFILE.greetingName;
      if (isFirebaseConfigured && auth) {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName });
        setUser({
          uid: cred.user.uid,
          email: cred.user.email || email,
          displayName,
          mode: 'firebase',
        });
        updateState((prev) => ({
          ...prev,
          settings: { ...prev.settings, ownerName: displayName },
        }));
        notify('Account created & synced');
        return;
      }
      const localUser: AuthUser = {
        uid: `local_${email.toLowerCase().trim()}`,
        email: email.trim(),
        displayName,
        mode: 'local',
      };
      saveLocalSession(localUser);
      setUser(localUser);
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, ownerName: displayName },
      }));
      notify('Local workspace ready');
    },
    [notify, updateState]
  );

  const loginWithGoogle = useCallback(async () => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Use Local Demo Mode or add VITE_FIREBASE_* keys in .env.');
    }
    const cred = await signInWithPopup(auth, googleProvider);
    setUser({
      uid: cred.user.uid,
      email: cred.user.email || PROFILE.email,
      displayName: cred.user.displayName || PROFILE.greetingName,
      mode: 'firebase',
    });
    notify('Signed in with Google');
  }, [notify]);

  const enterDemoMode = useCallback(() => {
    const demo: AuthUser = {
      uid: 'local_demo_user',
      email: PROFILE.email,
      displayName: state.settings.ownerName || PROFILE.greetingName,
      mode: 'local',
    };
    saveLocalSession(demo);
    setUser(demo);
    notify(`Welcome back, ${demo.displayName}`, 'info');
  }, [notify, state.settings.ownerName]);

  const logout = useCallback(async () => {
    if (isFirebaseConfigured && auth && user?.mode === 'firebase') {
      await signOut(auth);
    }
    saveLocalSession(null);
    setUser(null);
    notify('Signed out safely', 'info');
  }, [notify, user]);

  const setSeasonPreference = useCallback(
    (seasonPreference: SeasonPreference) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, seasonPreference },
      }));
    },
    [updateState]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      updateState((prev) => ({
        ...prev,
        settings: { ...prev.settings, theme },
      }));
    },
    [updateState]
  );

  const toggleTheme = useCallback(() => {
    setTheme(state.settings.theme === 'dark' ? 'light' : 'dark');
  }, [setTheme, state.settings.theme]);

  const jumpToDiaryDate = useCallback((dateKey: string) => {
    setSelectedDiaryDate(dateKey);
    setActiveSection('diary');
  }, []);

  const openResumeSection = useCallback(() => {
    setActiveWorkTab('resume');
    setActiveSection('work');
    window.setTimeout(() => {
      document.getElementById('resume-certifications')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  }, []);

  const exportJSON = useCallback(async () => {
    await exportBackupJSON(state, ist.dateKey);
    notify('Full JSON backup downloaded (including photos)');
  }, [ist.dateKey, notify, state]);

  const exportCSV = useCallback(() => {
    exportSummaryCSV(state, ist.dateKey);
    notify('CSV summary exported');
  }, [ist.dateKey, notify, state]);

  const importJSON = useCallback(
    async (file: File) => {
      try {
        const restored = await parseAndRestoreBackupJSON(file);
        setState(restored);
        notify('Backup restored successfully');
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Failed to import backup', 'error');
      }
    },
    [notify]
  );

  const reminders = useMemo<ReminderItem[]>(() => {
    const items: ReminderItem[] = [];
    const todayKey = ist.dateKey;
    const monthKey = ist.monthKey;

    // Today's unfinished priorities
    const priorities = state.today.prioritiesByDate[todayKey] || [];
    const openPri = priorities.filter((p) => !p.done && p.text.trim());
    if (openPri.length > 0) {
      items.push({
        id: 'rem_pri',
        title: `${openPri.length} Top Priorit${openPri.length > 1 ? 'ies' : 'y'} open today`,
        subtitle: openPri[0].text,
        urgency: 'today',
        targetSection: 'today',
      });
    }

    // Due today or overdue todos
    for (const todo of state.today.todos) {
      if (!todo.done && todo.dueDate && todo.dueDate <= todayKey) {
        items.push({
          id: `rem_todo_${todo.id}`,
          title: todo.text,
          subtitle: todo.dueDate === todayKey ? 'Due today' : `Overdue (${todo.dueDate})`,
          urgency: 'today',
          targetSection: 'today',
        });
      }
    }

    // Upcoming birthdays & important dates within 30 days
    for (const d of state.life.importantDates) {
      const diff = daysUntilNextOccurrence(d.date, todayKey);
      if (diff <= 30) {
        items.push({
          id: `rem_imp_${d.id}`,
          title: `${d.person}'s ${d.occasion}`,
          subtitle: diff === 0 ? 'Today!' : `In ${diff} day${diff > 1 ? 's' : ''}`,
          urgency: diff <= 7 ? 'today' : 'soon',
          targetSection: 'life',
        });
      }
    }

    // Unpaid monthly bills
    for (const bill of state.money.bills) {
      if (bill.cycle === 'Monthly' && !bill.paidMonths.includes(monthKey)) {
        const dayNow = Number(todayKey.slice(8, 10));
        const delta = bill.dueDay - dayNow;
        if (delta <= 7) {
          items.push({
            id: `rem_bill_${bill.id}`,
            title: `Bill due: ${bill.name} (₹${bill.amount.toLocaleString('en-IN')})`,
            subtitle: delta < 0 ? `Past due day ${bill.dueDay}` : delta === 0 ? 'Due today' : `Due in ${delta} day${delta > 1 ? 's' : ''}`,
            urgency: delta <= 2 ? 'today' : 'soon',
            targetSection: 'money',
          });
        }
      }
    }

    // Upcoming job interview / assessment steps
    for (const job of state.work.jobs) {
      if (job.stage === 'Interview' || job.stage === 'Assessment') {
        items.push({
          id: `rem_job_${job.id}`,
          title: `${job.stage}: ${job.company}`,
          subtitle: job.nextStepDate ? `Target date ${job.nextStepDate}` : job.role,
          urgency: 'soon',
          targetSection: 'work',
        });
      }
    }

    // Active challenges not yet ticked today
    for (const ch of state.calendar.challenges) {
      if (ch.status === 'active' && !ch.completedDates.includes(todayKey)) {
        items.push({
          id: `rem_chl_${ch.id}`,
          title: `Challenge: ${ch.title}`,
          subtitle: `${ch.completedDates.length}/${ch.totalDays} days done — tick today`,
          urgency: 'info',
          targetSection: 'calendar',
        });
      }
    }

    return items;
  }, [ist.dateKey, ist.monthKey, state]);

  const value: LifeOSContextValue = {
    state,
    updateState,
    user,
    authLoading,
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    enterDemoMode,
    logout,
    appName,
    appSubtitle,
    settingsOpen,
    setSettingsOpen,
    activeSection,
    setActiveSection,
    activeWorkTab,
    setActiveWorkTab,
    openResumeSection,
    selectedDiaryDate,
    setSelectedDiaryDate,
    jumpToDiaryDate,
    ist,
    activeSeason,
    setSeasonPreference,
    toggleTheme,
    setTheme,
    searchOpen,
    setSearchOpen,
    remindersOpen,
    setRemindersOpen,
    reminders,
    notify,
    toasts,
    dismissToast,
    exportJSON,
    exportCSV,
    importJSON,
    firebaseAvailable: isFirebaseConfigured,
  };

  return <LifeOSContext.Provider value={value}>{children}</LifeOSContext.Provider>;
};

export function useLifeOS(): LifeOSContextValue {
  const ctx = useContext(LifeOSContext);
  if (!ctx) throw new Error('useLifeOS must be used inside LifeOSProvider');
  return ctx;
}
