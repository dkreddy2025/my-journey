import { doc, getDoc, setDoc } from 'firebase/firestore';
import type { AuthUser, LifeOSState } from '../types/lifeos';
import { createDefaultState } from '../data/defaults';
import { db, isFirebaseConfigured } from '../firebase';
import { PROFILE } from '../config/profile';
import { exportAllPhotos, importPhotos } from './photoDb';

const STATE_KEY = 'personal_life_os_2027_state_v2';
const AUTH_KEY = 'personal_life_os_2027_local_auth';

export function loadLocalState(): LifeOSState {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createDefaultState();
    const parsed = JSON.parse(raw) as Partial<LifeOSState>;
    const defaults = createDefaultState();
    return {
      ...defaults,
      ...parsed,
      settings: { ...defaults.settings, ...parsed.settings },
      today: { ...defaults.today, ...parsed.today },
      work: { ...defaults.work, ...parsed.work },
      health: { ...defaults.health, ...parsed.health },
      money: { ...defaults.money, ...parsed.money },
      life: { ...defaults.life, ...parsed.life },
      fun: { ...defaults.fun, ...parsed.fun },
      calendar: {
        ...defaults.calendar,
        ...parsed.calendar,
        vision: {
          ...defaults.calendar.vision,
          ...parsed.calendar?.vision,
          horizons: {
            ...defaults.calendar.vision.horizons,
            ...parsed.calendar?.vision?.horizons,
          },
          lifeAreas: {
            ...defaults.calendar.vision.lifeAreas,
            ...parsed.calendar?.vision?.lifeAreas,
          },
        },
      },
      identity: { ...defaults.identity, ...parsed.identity },
      diary: { ...defaults.diary, ...parsed.diary },
    };
  } catch {
    return createDefaultState();
  }
}

export function saveLocalState(state: LifeOSState): void {
  try {
    localStorage.setItem(STATE_KEY, JSON.stringify(state));
  } catch {
    // quota error silently ignored; photos live in IndexedDB
  }
}

export async function loadRemoteState(uid: string): Promise<LifeOSState | null> {
  if (!isFirebaseConfigured || !db) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'data', 'lifeos'));
    if (snap.exists()) {
      return snap.data() as LifeOSState;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveRemoteState(uid: string, state: LifeOSState): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  try {
    await setDoc(doc(db, 'users', uid, 'data', 'lifeos'), state, { merge: true });
  } catch {
    // network/rules failure shouldn't crash UI
  }
}

export function loadLocalSession(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

export function saveLocalSession(user: AuthUser | null): void {
  try {
    if (user) localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    else localStorage.removeItem(AUTH_KEY);
  } catch {
    // ignore
  }
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function exportBackupJSON(state: LifeOSState, dateKey: string): Promise<void> {
  const photos = await exportAllPhotos();
  const payload = {
    exportedAt: new Date().toISOString(),
    app: state.settings.appSubtitle || PROFILE.appSubtitle,
    state,
    photos,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  downloadBlob(blob, `sanchika-backup-${dateKey}.json`);
}

export async function parseAndRestoreBackupJSON(file: File): Promise<LifeOSState> {
  const text = await file.text();
  const parsed = JSON.parse(text) as { state?: LifeOSState; photos?: Record<string, any> };
  const nextState = parsed.state ?? (parsed as unknown as LifeOSState);
  if (!nextState || typeof nextState !== 'object' || !nextState.today || !nextState.diary) {
    throw new Error('Invalid backup JSON format');
  }
  if (parsed.photos) {
    await importPhotos(parsed.photos);
  }
  saveLocalState(nextState);
  return nextState;
}

function csvCell(v: unknown): string {
  const s = String(v ?? '');
  return `"${s.replace(/"/g, '""')}"`;
}

export function exportSummaryCSV(state: LifeOSState, dateKey: string): void {
  const rows: string[] = [];
  rows.push(['Section', 'Date', 'Title / Item', 'Category / Status', 'Amount (INR) / Metric', 'Notes'].map(csvCell).join(','));

  for (const t of state.today.todos) {
    rows.push(['Todo', t.dueDate || '', t.text, `${t.priority} / ${t.done ? 'Done' : 'Open'}`, '', t.category].map(csvCell).join(','));
  }
  for (const j of state.work.jobs) {
    rows.push(['Job', j.appliedDate, `${j.company} — ${j.role}`, j.stage, j.ctc, j.notes].map(csvCell).join(','));
  }
  for (const p of state.work.dsa) {
    rows.push(['DSA', p.date, p.name, `${p.platform} / ${p.difficulty}`, p.solved ? 'Solved' : 'Pending', p.notes].map(csvCell).join(','));
  }
  for (const tx of state.money.transactions) {
    rows.push(['Money', tx.date, tx.description, `${tx.type} / ${tx.category}`, `₹${tx.amount}`, tx.paymentMode].map(csvCell).join(','));
  }
  for (const d of state.diary.entries) {
    rows.push(['Diary', d.date, d.title, d.mood, d.favourite ? 'Favourite' : '', d.content].map(csvCell).join(','));
  }
  for (const c of state.calendar.challenges) {
    rows.push(['Challenge', c.startDate, c.title, `${c.category} / ${c.status}`, `${c.completedDates.length}/${c.totalDays}`, c.reward].map(csvCell).join(','));
  }
  for (const e of state.identity.entries) {
    rows.push(['Identity', e.date, e.title, e.sectionId, '', e.content].map(csvCell).join(','));
  }

  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, `sanchika-export-${dateKey}.csv`);
}
