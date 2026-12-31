import type { Season } from '../types/lifeos';

const IST_TIMEZONE = 'Asia/Kolkata';

export interface ISTSnapshot {
  dateKey: string;      // YYYY-MM-DD
  monthKey: string;     // YYYY-MM
  timeDisplay: string;  // HH:MM:SS
  timeShort: string;    // HH:mm (24h)
  period: string;       // AM / PM
  dateDisplay: string;      // e.g., Thu, 31 Dec 2026
  dateDisplayLong: string;  // e.g., Thursday, 31 December
  hour24: number;
  monthIndex: number;   // 1-12
  greeting: string;
  autoSeason: Season;
}

export function getSeasonFromMonth(month1To12: number): Season {
  if (month1To12 >= 3 && month1To12 <= 5) return 'spring';
  if (month1To12 >= 6 && month1To12 <= 8) return 'summer';
  if (month1To12 >= 9 && month1To12 <= 11) return 'autumn';
  return 'winter';
}

export function getISTSnapshot(now: Date = new Date()): ISTSnapshot {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: IST_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const map: Record<string, string> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = p.value;
  }

  const year = map.year || '2027';
  const month = map.month || '01';
  const day = map.day || '01';
  const rawHour = Number(map.hour ?? '0');
  const hour24 = rawHour === 24 ? 0 : rawHour;
  const minute = map.minute || '00';
  const second = map.second || '00';
  const monthIndex = Number(month);

  const dateKey = `${year}-${month}-${day}`;
  const monthKey = `${year}-${month}`;
  const timeShort = `${String(hour24).padStart(2, '0')}:${minute}`;

  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const period = hour24 < 12 ? 'AM' : 'PM';
  const timeDisplay = `${String(hour12).padStart(2, '0')}:${minute}:${second}`;

  const dateDisplay = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(now);

  const dateDisplayLong = new Intl.DateTimeFormat('en-IN', {
    timeZone: IST_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);

  let greeting = 'Good evening';
  if (hour24 >= 5 && hour24 < 12) greeting = 'Good morning';
  else if (hour24 >= 12 && hour24 < 17) greeting = 'Good afternoon';

  return {
    dateKey,
    monthKey,
    timeDisplay,
    timeShort,
    period,
    dateDisplay,
    dateDisplayLong,
    hour24,
    monthIndex,
    greeting,
    autoSeason: getSeasonFromMonth(monthIndex),
  };
}

export function getTodayISTKey(): string {
  return getISTSnapshot().dateKey;
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function daysBetween(startKey: string, endKey: string): number {
  const [sy, sm, sd] = startKey.split('-').map(Number);
  const [ey, em, ed] = endKey.split('-').map(Number);
  const a = Date.UTC(sy, sm - 1, sd);
  const b = Date.UTC(ey, em - 1, ed);
  return Math.round((b - a) / 86400000);
}

export function formatDatePretty(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  if (!y || !m || !d) return dateKey;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(dt);
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Math.abs(safe) % 1 === 0 ? 0 : 2,
  }).format(safe);
}

export function computeStreak(completedDates: string[], todayKey: string): number {
  if (completedDates.length === 0) return 0;
  const set = new Set(completedDates);
  let cursor = set.has(todayKey) ? todayKey : addDaysToDateKey(todayKey, -1);
  if (!set.has(cursor)) return 0;
  let count = 0;
  while (set.has(cursor)) {
    count++;
    cursor = addDaysToDateKey(cursor, -1);
  }
  return count;
}

export function getDayOfYearIndex(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map(Number);
  const start = Date.UTC(y, 0, 1);
  const curr = Date.UTC(y, m - 1, d);
  return Math.floor((curr - start) / 86400000);
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function daysUntilNextOccurrence(dateKey: string, todayKey: string): number {
  const [, tm, td] = dateKey.split('-').map(Number);
  const [cy, cm, cd] = todayKey.split('-').map(Number);
  if (!tm || !td || !cy) return 999;
  const todayUTC = Date.UTC(cy, cm - 1, cd);
  let nextUTC = Date.UTC(cy, tm - 1, td);
  if (nextUTC < todayUTC) {
    nextUTC = Date.UTC(cy + 1, tm - 1, td);
  }
  return Math.round((nextUTC - todayUTC) / 86400000);
}
