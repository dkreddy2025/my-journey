import React, { useMemo, useState } from 'react';
import {
  BookHeart,
  Check,
  CheckSquare,
  Clock,
  Flame,
  Plus,
  Shuffle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { TELUGU_QUOTES } from '../data/teluguQuotes';
import { computeStreak, getDayOfYearIndex, uid } from '../lib/ist';
import { GlassCard, SectionHeader } from '../components/ui/GlassCard';
import { ProgressBar } from '../components/ui/ProgressBar';

export const TodaySection: React.FC = () => {
  const { state, updateState, ist, jumpToDiaryDate, notify } = useLifeOS();
  const today = ist.dateKey;

  // Telugu quote auto-rotated by IST day of year, with manual shuffle offset
  const baseQuoteIdx = getDayOfYearIndex(today) % TELUGU_QUOTES.length;
  const [shuffleOffset, setShuffleOffset] = useState(0);
  const currentQuote = TELUGU_QUOTES[(baseQuoteIdx + shuffleOffset) % TELUGU_QUOTES.length];

  const handleShuffleQuote = () => {
    setShuffleOffset((prev) => {
      const nextStep = 1 + Math.floor(Math.random() * (TELUGU_QUOTES.length - 1));
      return (prev + nextStep) % TELUGU_QUOTES.length;
    });
  };

  // Top 3 Priorities
  const rawPriorities = state.today.prioritiesByDate[today] || [
    { id: 'pri_a', text: '', done: false },
    { id: 'pri_b', text: '', done: false },
    { id: 'pri_c', text: '', done: false },
  ];
  const priorities = [0, 1, 2].map(
    (i) => rawPriorities[i] || { id: `pri_${today}_${i}`, text: '', done: false }
  );

  const setPriority = (index: number, patch: { text?: string; done?: boolean }) => {
    updateState((prev) => {
      const existing = [0, 1, 2].map(
        (i) =>
          prev.today.prioritiesByDate[today]?.[i] || {
            id: `pri_${today}_${i}`,
            text: '',
            done: false,
          }
      );
      existing[index] = { ...existing[index], ...patch };
      return {
        ...prev,
        today: {
          ...prev.today,
          prioritiesByDate: { ...prev.today.prioritiesByDate, [today]: existing },
        },
      };
    });
  };

  // To-do list
  const [todoText, setTodoText] = useState('');
  const [todoPriority, setTodoPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [todoCategory, setTodoCategory] = useState('Personal');
  const [todoFilter, setTodoFilter] = useState<'all' | 'open' | 'done'>('all');

  const filteredTodos = useMemo(() => {
    return state.today.todos.filter((t) => {
      if (todoFilter === 'open') return !t.done;
      if (todoFilter === 'done') return t.done;
      return true;
    });
  }, [state.today.todos, todoFilter]);

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!todoText.trim()) return;
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        todos: [
          {
            id: uid('todo'),
            text: todoText.trim(),
            done: false,
            priority: todoPriority,
            category: todoCategory,
            dueDate: today,
            createdAt: new Date().toISOString(),
          },
          ...prev.today.todos,
        ],
      },
    }));
    setTodoText('');
    notify('Task added');
  };

  const toggleTodo = (id: string) => {
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        todos: prev.today.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      },
    }));
  };

  const deleteTodo = (id: string) => {
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        todos: prev.today.todos.filter((t) => t.id !== id),
      },
    }));
  };

  // Schedule time blocks
  const [blkStart, setBlkStart] = useState('09:00');
  const [blkEnd, setBlkEnd] = useState('10:00');
  const [blkTitle, setBlkTitle] = useState('');
  const [blkTag, setBlkTag] = useState('Focus');

  const blocks = useMemo(() => {
    const list = state.today.scheduleByDate[today] || [];
    return [...list].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [state.today.scheduleByDate, today]);

  const addBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blkTitle.trim()) return;
    updateState((prev) => {
      const current = prev.today.scheduleByDate[today] || [];
      return {
        ...prev,
        today: {
          ...prev.today,
          scheduleByDate: {
            ...prev.today.scheduleByDate,
            [today]: [
              ...current,
              {
                id: uid('blk'),
                startTime: blkStart,
                endTime: blkEnd,
                title: blkTitle.trim(),
                tag: blkTag,
                done: false,
              },
            ],
          },
        },
      };
    });
    setBlkTitle('');
  };

  const toggleBlock = (id: string) => {
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        scheduleByDate: {
          ...prev.today.scheduleByDate,
          [today]: (prev.today.scheduleByDate[today] || []).map((b) =>
            b.id === id ? { ...b, done: !b.done } : b
          ),
        },
      },
    }));
  };

  const deleteBlock = (id: string) => {
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        scheduleByDate: {
          ...prev.today.scheduleByDate,
          [today]: (prev.today.scheduleByDate[today] || []).filter((b) => b.id !== id),
        },
      },
    }));
  };

  // Habits
  const [habitName, setHabitName] = useState('');
  const [habitIcon, setHabitIcon] = useState('✨');

  const habitsDoneToday = state.today.habits.filter((h) => h.completedDates.includes(today)).length;
  const habitPct = state.today.habits.length ? (habitsDoneToday / state.today.habits.length) * 100 : 0;

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        habits: [
          ...prev.today.habits,
          {
            id: uid('hab'),
            name: habitName.trim(),
            icon: habitIcon || '⭐',
            color: 'var(--accent)',
            completedDates: [],
          },
        ],
      },
    }));
    setHabitName('');
    notify('Habit added');
  };

  const toggleHabitToday = (id: string) => {
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        habits: prev.today.habits.map((h) => {
          if (h.id !== id) return h;
          const exists = h.completedDates.includes(today);
          return {
            ...h,
            completedDates: exists
              ? h.completedDates.filter((d) => d !== today)
              : [...h.completedDates, today],
          };
        }),
      },
    }));
  };

  const deleteHabit = (id: string) => {
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        habits: prev.today.habits.filter((h) => h.id !== id),
      },
    }));
  };

  // Quick daily note
  const dailyNote = state.today.dailyNotesByDate[today] ?? '';
  const setDailyNote = (text: string) => {
    updateState((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        dailyNotesByDate: { ...prev.today.dailyNotesByDate, [today]: text },
      },
    }));
  };

  const doneTodosCount = state.today.todos.filter((t) => t.done).length;
  const priDoneCount = priorities.filter((p) => p.done && p.text.trim()).length;

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Today"
        subtitle={`${ist.dateDisplay} · Focused command center for your day`}
        badge={`${priDoneCount}/3 Priorities · ${habitsDoneToday}/${state.today.habits.length} Habits`}
        right={
          <button
            onClick={() => jumpToDiaryDate(today)}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap"
          >
            <BookHeart className="h-4 w-4" />
            Open Today’s Diary Entry
          </button>
        }
      />

      {/* Daily Telugu Quote Widget */}
      <GlassCard className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-25 blur-2xl"
          style={{ background: 'var(--accent)' }}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Daily Telugu Quote · {currentQuote.theme}
              </span>
            </div>
            <p className="font-telugu text-lg sm:text-xl font-semibold leading-relaxed text-primary">
              “{currentQuote.telugu}”
            </p>
            <p className="text-sm text-secondary italic">{currentQuote.meaning}</p>
          </div>
          <button
            onClick={handleShuffleQuote}
            className="glass-subtle inline-flex shrink-0 items-center gap-1.5 self-start rounded-xl px-3 py-2 text-xs font-medium text-primary hover:bg-white/15 sm:self-center"
            title="Shuffle Telugu quote"
          >
            <Shuffle className="h-3.5 w-3.5" style={{ color: 'var(--accent)' }} />
            Shuffle
          </button>
        </div>
      </GlassCard>

      {/* Main Grid */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left column: Top 3 Priorities + To-Do List */}
        <div className="space-y-5 lg:col-span-7">
          {/* Top 3 Priorities */}
          <GlassCard>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-primary">
                Top 3 Priorities
              </h3>
              <span className="text-xs text-muted">{priDoneCount} / 3 complete</span>
            </div>
            <div className="space-y-2.5">
              {priorities.map((p, idx) => (
                <div
                  key={p.id}
                  className="glass-subtle flex items-center gap-3 rounded-xl px-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => setPriority(idx, { done: !p.done })}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border text-xs font-bold transition ${
                      p.done
                        ? 'border-transparent text-white'
                        : 'border-slate-400/40 text-muted hover:border-slate-300'
                    }`}
                    style={p.done ? { background: 'var(--accent)' } : undefined}
                    aria-label={`Toggle priority ${idx + 1}`}
                  >
                    {p.done ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                  </button>
                  <input
                    value={p.text}
                    onChange={(e) => setPriority(idx, { text: e.target.value })}
                    placeholder={`Priority #${idx + 1} for today...`}
                    className={`w-full bg-transparent text-sm outline-none placeholder:text-muted ${
                      p.done ? 'line-through text-muted' : 'text-primary'
                    }`}
                  />
                </div>
              ))}
            </div>
          </GlassCard>

          {/* To-Do List */}
          <GlassCard>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <h3 className="font-display text-base font-semibold text-primary">To-Do List</h3>
                <span className="text-xs text-muted">
                  ({doneTodosCount}/{state.today.todos.length})
                </span>
              </div>
              <div className="flex rounded-xl bg-slate-500/15 p-0.5 text-xs">
                {(['all', 'open', 'done'] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setTodoFilter(f)}
                    className={`rounded-lg px-2.5 py-1 font-medium capitalize transition ${
                      todoFilter === f ? 'bg-white/20 text-primary shadow' : 'text-muted hover:text-primary'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={addTodo} className="mb-3 flex flex-wrap gap-2">
              <input
                value={todoText}
                onChange={(e) => setTodoText(e.target.value)}
                placeholder="Add a task..."
                className="glass-input min-w-[180px] flex-1 rounded-xl px-3 py-2 text-sm"
              />
              <select
                value={todoPriority}
                onChange={(e) => setTodoPriority(e.target.value as 'high' | 'medium' | 'low')}
                className="glass-input rounded-xl px-2.5 py-2 text-xs"
              >
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
              <select
                value={todoCategory}
                onChange={(e) => setTodoCategory(e.target.value)}
                className="glass-input rounded-xl px-2.5 py-2 text-xs"
              >
                <option>Personal</option>
                <option>Career</option>
                <option>Study</option>
                <option>Finance</option>
                <option>Family</option>
                <option>Health</option>
              </select>
              <button
                type="submit"
                className="btn-accent inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" /> Add
              </button>
            </form>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {filteredTodos.length === 0 && (
                <p className="py-6 text-center text-xs text-muted">No tasks in this view.</p>
              )}
              {filteredTodos.map((t) => (
                <div
                  key={t.id}
                  className="glass-subtle flex items-center justify-between gap-2.5 rounded-xl px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <button
                      onClick={() => toggleTodo(t.id)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                        t.done ? 'border-transparent text-white' : 'border-slate-400/40'
                      }`}
                      style={t.done ? { background: 'var(--accent)' } : undefined}
                      aria-label="Toggle task"
                    >
                      {t.done && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <div className="min-w-0">
                      <p
                        className={`truncate text-sm ${
                          t.done ? 'line-through text-muted' : 'text-primary'
                        }`}
                      >
                        {t.text}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5 text-[10px]">
                        <span
                          className={`rounded px-1.5 py-0.5 font-semibold uppercase ${
                            t.priority === 'high'
                              ? 'bg-rose-500/20 text-rose-400'
                              : t.priority === 'medium'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-emerald-500/20 text-emerald-400'
                          }`}
                        >
                          {t.priority}
                        </span>
                        <span className="text-muted">{t.category}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => deleteTodo(t.id)}
                    className="rounded-lg p-1.5 text-muted hover:bg-rose-500/15 hover:text-rose-400"
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Daily Schedule */}
          <GlassCard>
            <div className="mb-3 flex items-center gap-2">
              <Clock className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              <h3 className="font-display text-base font-semibold text-primary">
                Daily Schedule (Time Blocks)
              </h3>
            </div>
            <form onSubmit={addBlock} className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-12">
              <input
                type="time"
                value={blkStart}
                onChange={(e) => setBlkStart(e.target.value)}
                className="glass-input rounded-xl px-2 py-2 text-xs sm:col-span-2"
              />
              <input
                type="time"
                value={blkEnd}
                onChange={(e) => setBlkEnd(e.target.value)}
                className="glass-input rounded-xl px-2 py-2 text-xs sm:col-span-2"
              />
              <input
                value={blkTitle}
                onChange={(e) => setBlkTitle(e.target.value)}
                placeholder="Focus block title..."
                className="glass-input col-span-2 rounded-xl px-3 py-2 text-sm sm:col-span-5"
              />
              <select
                value={blkTag}
                onChange={(e) => setBlkTag(e.target.value)}
                className="glass-input rounded-xl px-2 py-2 text-xs sm:col-span-2"
              >
                <option>Focus</option>
                <option>Coding</option>
                <option>Work</option>
                <option>Health</option>
                <option>Fitness</option>
                <option>Mind</option>
              </select>
              <button
                type="submit"
                className="btn-accent flex items-center justify-center rounded-xl py-2 text-xs font-semibold sm:col-span-1"
                aria-label="Add time block"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>

            <div className="space-y-2">
              {blocks.length === 0 && (
                <p className="py-5 text-center text-xs text-muted">No time blocks scheduled yet.</p>
              )}
              {blocks.map((b) => (
                <div
                  key={b.id}
                  className="glass-subtle flex items-center justify-between gap-3 rounded-xl px-3 py-2"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      onClick={() => toggleBlock(b.id)}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        b.done ? 'border-transparent text-white' : 'border-slate-400/40'
                      }`}
                      style={b.done ? { background: 'var(--accent)' } : undefined}
                      aria-label="Toggle time block"
                    >
                      {b.done && <Check className="h-3 w-3" />}
                    </button>
                    <span className="font-mono-clock shrink-0 text-xs font-medium text-secondary">
                      {b.startTime}–{b.endTime}
                    </span>
                    <span
                      className={`truncate text-sm ${
                        b.done ? 'line-through text-muted' : 'text-primary'
                      }`}
                    >
                      {b.title}
                    </span>
                    <span
                      className="hidden sm:inline rounded-full px-2 py-0.5 text-[10px] font-medium"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {b.tag}
                    </span>
                  </div>
                  <button
                    onClick={() => deleteBlock(b.id)}
                    className="rounded-lg p-1.5 text-muted hover:text-rose-400"
                    aria-label="Delete block"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {/* Right column: Habit Tracker + Quick Daily Note */}
        <div className="space-y-5 lg:col-span-5">
          {/* Habit Tracker */}
          <GlassCard>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <h3 className="font-display text-base font-semibold text-primary">
                  Habit Tracker & Streaks
                </h3>
              </div>
              <span className="text-xs font-semibold text-primary">{Math.round(habitPct)}%</span>
            </div>
            <ProgressBar value={habitPct} className="mb-4" />

            <div className="space-y-2 mb-3">
              {state.today.habits.map((h) => {
                const doneToday = h.completedDates.includes(today);
                const streak = computeStreak(h.completedDates, today);
                return (
                  <div
                    key={h.id}
                    className="glass-subtle flex items-center justify-between gap-2 rounded-xl px-3 py-2.5"
                  >
                    <button
                      onClick={() => toggleHabitToday(h.id)}
                      className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                          doneToday ? 'border-transparent text-white' : 'border-slate-400/40'
                        }`}
                        style={doneToday ? { background: h.color || 'var(--accent)' } : undefined}
                      >
                        {doneToday ? <Check className="h-3.5 w-3.5" /> : <span className="text-xs">{h.icon}</span>}
                      </span>
                      <span
                        className={`truncate text-sm font-medium ${
                          doneToday ? 'text-primary' : 'text-secondary'
                        }`}
                      >
                        {h.name}
                      </span>
                    </button>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-400">
                        <Flame className="h-3 w-3" /> {streak}d
                      </span>
                      <button
                        onClick={() => deleteHabit(h.id)}
                        className="rounded-lg p-1 text-muted hover:text-rose-400"
                        aria-label="Delete habit"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={addHabit} className="flex gap-2">
              <input
                value={habitIcon}
                onChange={(e) => setHabitIcon(e.target.value)}
                className="glass-input w-12 rounded-xl px-2 py-2 text-center text-sm"
                maxLength={2}
                aria-label="Habit emoji"
              />
              <input
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="New daily habit..."
                className="glass-input flex-1 rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="btn-accent rounded-xl px-3 py-2 text-xs font-semibold"
                aria-label="Add habit"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>
          </GlassCard>

          {/* Quick Daily Note */}
          <GlassCard>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-primary">Quick Daily Note</h3>
              <span className="text-[11px] text-muted">Auto-saved</span>
            </div>
            <textarea
              value={dailyNote}
              onChange={(e) => setDailyNote(e.target.value)}
              rows={5}
              placeholder="Capture thoughts, reminders, or intentions for today..."
              className="glass-input w-full resize-none rounded-xl p-3 text-sm leading-relaxed"
            />
            <button
              onClick={() => jumpToDiaryDate(today)}
              className="glass-subtle mt-3 flex w-full items-center justify-center gap-2 rounded-xl py-2 text-xs font-medium text-primary hover:bg-white/15"
            >
              <BookHeart className="h-4 w-4" style={{ color: 'var(--accent)' }} />
              Jump to Full Personal Diary ({today})
            </button>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};
