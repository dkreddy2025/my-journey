import React, { useMemo, useState } from 'react';
import {
  BookHeart,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  NotebookPen,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { addDaysToDateKey, formatDatePretty, uid } from '../lib/ist';
import { GlassCard, SectionHeader } from '../components/ui/GlassCard';
import { ChallengesSubSection } from './calendar/ChallengesSubSection';
import { VisionSubSection } from './calendar/VisionSubSection';

type MainTab = 'calendar' | 'challenges' | 'vision';
type CalendarView = 'month' | 'week' | 'day';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const CalendarResetSection: React.FC = () => {
  const { state, updateState, ist, jumpToDiaryDate, notify } = useLifeOS();
  const [mainTab, setMainTab] = useState<MainTab>('calendar');
  const [calView, setCalView] = useState<CalendarView>('month');
  const [focusDate, setFocusDate] = useState(ist.dateKey);

  // Map dates that have diary entries or photos
  const diaryIndicators = useMemo(() => {
    const map: Record<string, { entries: number; photos: number }> = {};
    for (const d of state.diary.entries) {
      if (!map[d.date]) map[d.date] = { entries: 0, photos: 0 };
      map[d.date].entries += 1;
      map[d.date].photos += d.photos.length;
    }
    return map;
  }, [state.diary.entries]);

  const [fy, fm] = focusDate.split('-').map(Number);

  // Month grid cells
  const monthCells = useMemo(() => {
    const firstDayUTC = new Date(Date.UTC(fy, fm - 1, 1));
    const startWeekday = firstDayUTC.getUTCDay(); // 0=Sun
    const daysInMonth = new Date(Date.UTC(fy, fm, 0)).getUTCDate();
    const cells: { key: string; day: number; inMonth: boolean }[] = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
      const dt = new Date(Date.UTC(fy, fm - 1, -i));
      const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
      cells.push({ key, day: dt.getUTCDate(), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ key: `${fy}-${String(fm).padStart(2, '0')}-${String(d).padStart(2, '0')}`, day: d, inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const extra = cells.length - (startWeekday + daysInMonth) + 1;
      const dt = new Date(Date.UTC(fy, fm, extra));
      const key = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
      cells.push({ key, day: dt.getUTCDate(), inMonth: false });
    }
    return cells;
  }, [fy, fm]);

  // Week days around focusDate
  const weekDays = useMemo(() => {
    const [y, m, d] = focusDate.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    const wd = dt.getUTCDay();
    return Array.from({ length: 7 }, (_, idx) => addDaysToDateKey(focusDate, idx - wd));
  }, [focusDate]);

  const shiftFocus = (dir: -1 | 1) => {
    if (calView === 'month') {
      const dt = new Date(Date.UTC(fy, fm - 1 + dir, 1));
      setFocusDate(`${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-01`);
    } else if (calView === 'week') {
      setFocusDate(addDaysToDateKey(focusDate, dir * 7));
    } else {
      setFocusDate(addDaysToDateKey(focusDate, dir));
    }
  };

  // Monthly / Yearly review prompts
  const [revType, setRevType] = useState<'monthly' | 'yearly'>('monthly');
  const periodKey = revType === 'monthly' ? focusDate.slice(0, 7) : focusDate.slice(0, 4);
  const existingRev = state.calendar.reviews.find(
    (r) => r.periodType === revType && r.periodKey === periodKey
  );
  const [wins, setWins] = useState(existingRev?.wins || '');
  const [challenges, setChallenges] = useState(existingRev?.challenges || '');
  const [lessons, setLessons] = useState(existingRev?.lessons || '');
  const [nextFocus, setNextFocus] = useState(existingRev?.nextFocus || '');

  const loadReview = (nextType: 'monthly' | 'yearly', nextKey: string) => {
    const found = state.calendar.reviews.find(
      (r) => r.periodType === nextType && r.periodKey === nextKey
    );
    setWins(found?.wins || '');
    setChallenges(found?.challenges || '');
    setLessons(found?.lessons || '');
    setNextFocus(found?.nextFocus || '');
  };

  const saveReview = () => {
    updateState((prev) => {
      const exists = prev.calendar.reviews.find(
        (r) => r.periodType === revType && r.periodKey === periodKey
      );
      const entry = {
        id: exists?.id || uid('rev'),
        periodType: revType,
        periodKey,
        wins,
        challenges,
        lessons,
        nextFocus,
        updatedAt: ist.dateKey,
      };
      return {
        ...prev,
        calendar: {
          ...prev.calendar,
          reviews: exists
            ? prev.calendar.reviews.map((r) => (r.id === exists.id ? entry : r))
            : [entry, ...prev.calendar.reviews],
        },
      };
    });
    notify(`${revType === 'monthly' ? 'Monthly' : 'Yearly'} review saved`);
  };

  const focusDiaryEntries = state.diary.entries.filter((d) => d.date === focusDate);

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Calendar & Reset"
        subtitle="Month / Week / Day views, periodic reviews, Challenges & long-term Vision"
      />

      {/* Main Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'calendar', label: 'Calendar & Reviews', icon: CalendarIcon },
            { id: 'challenges', label: 'Challenges', icon: Flame },
            { id: 'vision', label: 'Vision', icon: Compass },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setMainTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              mainTab === id ? 'btn-accent' : 'glass-subtle text-secondary hover:text-primary'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {mainTab === 'calendar' && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Calendar View */}
          <GlassCard className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button onClick={() => shiftFocus(-1)} className="glass-subtle rounded-lg p-1.5 hover:bg-white/15" aria-label="Previous">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <h3 className="font-display text-base font-bold text-primary min-w-[140px] text-center">
                  {calView === 'day' ? formatDatePretty(focusDate) : `${MONTH_NAMES[fm - 1]} ${fy}`}
                </h3>
                <button onClick={() => shiftFocus(1)} className="glass-subtle rounded-lg p-1.5 hover:bg-white/15" aria-label="Next">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="flex rounded-xl bg-slate-500/15 p-0.5 text-xs font-semibold">
                {(['month', 'week', 'day'] as const).map((v) => (
                  <button
                    key={v}
                    onClick={() => setCalView(v)}
                    className={`rounded-lg px-2.5 py-1 capitalize transition ${calView === v ? 'bg-white/20 text-primary shadow' : 'text-muted'}`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {calView === 'month' && (
              <div>
                <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold uppercase text-muted">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                    <span key={d} className="py-1">{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1.5">
                  {monthCells.map((cell) => {
                    const ind = diaryIndicators[cell.key];
                    const isToday = cell.key === ist.dateKey;
                    const isSelected = cell.key === focusDate;
                    return (
                      <button
                        key={cell.key}
                        onClick={() => setFocusDate(cell.key)}
                        className={`relative flex h-12 sm:h-14 flex-col items-center justify-center rounded-xl border text-xs font-medium transition ${
                          isSelected
                            ? 'border-transparent text-white shadow'
                            : isToday
                              ? 'border-amber-400/70 bg-amber-400/10 text-primary'
                              : cell.inMonth
                                ? 'border-slate-400/15 bg-slate-500/10 text-primary hover:bg-white/10'
                                : 'border-transparent text-muted/45'
                        }`}
                        style={isSelected ? { background: 'var(--accent)' } : undefined}
                      >
                        <span>{cell.day}</span>
                        {ind && (
                          <div className="mt-0.5 flex items-center gap-1">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" title={`${ind.entries} diary entries`} />
                            {ind.photos > 0 && (
                              <span className="h-1.5 w-1.5 rounded-full bg-amber-300" title={`${ind.photos} photos`} />
                            )}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" /> Diary entry
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-amber-300" /> Has photos
                  </span>
                </div>
              </div>
            )}

            {calView === 'week' && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-7">
                {weekDays.map((dk) => {
                  const ind = diaryIndicators[dk];
                  const isSelected = dk === focusDate;
                  return (
                    <button
                      key={dk}
                      onClick={() => setFocusDate(dk)}
                      className={`flex flex-col items-center rounded-xl border p-3 text-xs transition ${
                        isSelected ? 'border-transparent text-white' : 'border-slate-400/20 bg-slate-500/10 text-primary hover:bg-white/10'
                      }`}
                      style={isSelected ? { background: 'var(--accent)' } : undefined}
                    >
                      <span className="text-[10px] opacity-80">{dk.slice(5)}</span>
                      <span className="mt-1 font-bold">{Number(dk.slice(8, 10))}</span>
                      {ind && (
                        <span className="mt-1 text-[10px] text-emerald-300">
                          {ind.entries} entry
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Selected Day Summary */}
            <div className="rounded-xl border border-slate-400/20 bg-slate-500/10 p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-primary">
                  Selected: {formatDatePretty(focusDate)}
                </span>
                <button
                  onClick={() => jumpToDiaryDate(focusDate)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-white"
                  style={{ background: 'var(--accent)' }}
                >
                  <BookHeart className="h-3.5 w-3.5" />
                  Open in Diary
                </button>
              </div>
              {focusDiaryEntries.length === 0 ? (
                <p className="text-xs text-muted">No diary entries recorded on this date yet.</p>
              ) : (
                focusDiaryEntries.map((de) => (
                  <div key={de.id} className="glass-subtle rounded-lg px-2.5 py-2 text-xs">
                    <div className="font-semibold text-primary">{de.title}</div>
                    <p className="truncate text-muted">{de.mood} · {de.photos.length} photos · {de.content}</p>
                  </div>
                ))
              )}
            </div>
          </GlassCard>

          {/* Monthly & Yearly Review Prompts */}
          <GlassCard className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <NotebookPen className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <h3 className="font-display text-base font-semibold text-primary">
                  Reset & Review
                </h3>
              </div>
              <div className="flex rounded-xl bg-slate-500/15 p-0.5 text-xs font-semibold">
                {(['monthly', 'yearly'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setRevType(t);
                      loadReview(t, t === 'monthly' ? focusDate.slice(0, 7) : focusDate.slice(0, 4));
                    }}
                    className={`rounded-lg px-2.5 py-1 capitalize ${revType === t ? 'bg-white/20 text-primary shadow' : 'text-muted'}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted">
              Period: <strong className="text-primary">{periodKey}</strong>
            </p>
            <label className="block text-xs text-muted">
              Biggest Wins & Highlights
              <textarea rows={2} value={wins} onChange={(e) => setWins(e.target.value)} className="glass-input mt-1 w-full resize-none rounded-xl p-2.5 text-sm" />
            </label>
            <label className="block text-xs text-muted">
              What Felt Challenging?
              <textarea rows={2} value={challenges} onChange={(e) => setChallenges(e.target.value)} className="glass-input mt-1 w-full resize-none rounded-xl p-2.5 text-sm" />
            </label>
            <label className="block text-xs text-muted">
              Key Lessons Learned
              <textarea rows={2} value={lessons} onChange={(e) => setLessons(e.target.value)} className="glass-input mt-1 w-full resize-none rounded-xl p-2.5 text-sm" />
            </label>
            <label className="block text-xs text-muted">
              Focus for Next {revType === 'monthly' ? 'Month' : 'Year'}
              <textarea rows={2} value={nextFocus} onChange={(e) => setNextFocus(e.target.value)} className="glass-input mt-1 w-full resize-none rounded-xl p-2.5 text-sm" />
            </label>
            <button onClick={saveReview} className="btn-accent w-full rounded-xl py-2 text-xs font-semibold">
              Save {revType === 'monthly' ? 'Monthly' : 'Yearly'} Review
            </button>
          </GlassCard>
        </div>
      )}

      {mainTab === 'challenges' && <ChallengesSubSection />}
      {mainTab === 'vision' && <VisionSubSection />}
    </div>
  );
};
