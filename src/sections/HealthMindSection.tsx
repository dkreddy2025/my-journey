import React, { useState } from 'react';
import {
  Activity,
  Droplets,
  Footprints,
  Heart,
  Minus,
  Moon,
  Plus,
  Smile,
  Trash2,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { MOOD_OPTIONS } from '../data/constants';
import { uid } from '../lib/ist';
import type { MoodTag } from '../types/lifeos';
import { GlassCard, SectionHeader } from '../components/ui/GlassCard';
import { ProgressBar } from '../components/ui/ProgressBar';

export const HealthMindSection: React.FC = () => {
  const { state, updateState, ist, notify } = useLifeOS();
  const [date, setDate] = useState(ist.dateKey);

  // Water log (SINGLE source of truth for Water Tracker in the entire app)
  const water = state.health.waterLogs[date] || { date, glasses: 0, goal: 10 };
  const setWater = (glasses: number, goal = water.goal) => {
    const safeGlasses = Math.max(0, Math.min(30, glasses));
    const safeGoal = Math.max(1, Math.min(24, goal));
    updateState((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        waterLogs: {
          ...prev.health.waterLogs,
          [date]: { date, glasses: safeGlasses, goal: safeGoal },
        },
      },
    }));
  };

  // Sleep log
  const sleep = state.health.sleepLogs[date] || {
    date,
    hours: 7,
    bedTime: '23:00',
    wakeTime: '06:00',
    quality: 4,
  };
  const updateSleep = (patch: Partial<typeof sleep>) => {
    updateState((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        sleepLogs: {
          ...prev.health.sleepLogs,
          [date]: { ...sleep, ...patch, date },
        },
      },
    }));
  };

  // Body metrics (optional weight & steps)
  const metric = state.health.bodyMetrics[date] || { date, weightKg: undefined, steps: undefined };
  const updateMetric = (patch: Partial<typeof metric>) => {
    updateState((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        bodyMetrics: {
          ...prev.health.bodyMetrics,
          [date]: { ...metric, ...patch, date },
        },
      },
    }));
  };

  // Mood check-in & gratitude
  const moodLog = state.health.moodLogs[date] || {
    date,
    mood: 'Calm' as MoodTag,
    energy: 3,
    gratitude: '',
    reflection: '',
  };
  const updateMood = (patch: Partial<typeof moodLog>) => {
    updateState((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        moodLogs: {
          ...prev.health.moodLogs,
          [date]: { ...moodLog, ...patch, date },
        },
      },
    }));
  };

  // Workout log form
  const [wType, setWType] = useState('');
  const [wDuration, setWDuration] = useState('45');
  const [wCalories, setWCalories] = useState('');
  const [wNotes, setWNotes] = useState('');

  const addWorkout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wType.trim()) return;
    updateState((prev) => ({
      ...prev,
      health: {
        ...prev.health,
        workouts: [
          {
            id: uid('wrk'),
            date,
            type: wType.trim(),
            durationMin: Number(wDuration) || 30,
            calories: wCalories ? Number(wCalories) : undefined,
            notes: wNotes.trim(),
          },
          ...prev.health.workouts,
        ],
      },
    }));
    setWType('');
    setWCalories('');
    setWNotes('');
    notify('Workout logged');
  };

  const recentSleep = Object.values(state.health.sleepLogs)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Health & Mind"
        subtitle="Sleep, daily water intake, workouts, metrics, mood & gratitude"
        right={
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-xs font-medium"
          />
        }
      />

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Daily Water Intake Tracker */}
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Droplets className="h-5 w-5 text-sky-400" />
              <div>
                <h3 className="font-display text-base font-semibold text-primary">
                  Water Intake Tracker
                </h3>
                <p className="text-[11px] text-muted">
                  {(water.glasses * 0.25).toFixed(2)} L / {(water.goal * 0.25).toFixed(2)} L (250 ml per glass)
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setWater(water.glasses - 1)}
                className="glass-subtle rounded-lg p-2 hover:bg-white/15"
                aria-label="Remove glass"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="font-mono-clock w-10 text-center text-lg font-bold text-primary">
                {water.glasses}
              </span>
              <button
                onClick={() => setWater(water.glasses + 1)}
                className="btn-accent rounded-lg p-2"
                aria-label="Add glass"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <ProgressBar
            value={(water.glasses / water.goal) * 100}
            color="linear-gradient(90deg, #38bdf8, #06b6d4)"
            height="h-3"
          />

          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {Array.from({ length: water.goal }, (_, idx) => {
              const filled = idx < water.glasses;
              return (
                <button
                  key={idx}
                  onClick={() => setWater(idx + 1 === water.glasses ? idx : idx + 1)}
                  className={`flex h-9 items-center justify-center rounded-lg border text-xs transition ${
                    filled
                      ? 'border-sky-400/60 bg-sky-400/30 text-sky-200'
                      : 'border-slate-400/25 bg-slate-500/10 text-muted hover:border-sky-400/40'
                  }`}
                  title={`Glass ${idx + 1}`}
                >
                  💧
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between text-xs text-muted">
            <span>Daily goal (glasses):</span>
            <input
              type="number"
              min={1}
              max={24}
              value={water.goal}
              onChange={(e) => setWater(water.glasses, Number(e.target.value) || 10)}
              className="glass-input w-20 rounded-lg px-2 py-1 text-center text-xs"
            />
          </div>
        </GlassCard>

        {/* Sleep Tracker */}
        <GlassCard className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Moon className="h-5 w-5 text-indigo-400" />
              <h3 className="font-display text-base font-semibold text-primary">Sleep Tracker</h3>
            </div>
            <span className="font-mono-clock rounded-full bg-indigo-500/20 px-3 py-0.5 text-sm font-bold text-indigo-300">
              {sleep.hours} hrs
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <label className="text-xs text-muted">
              Bedtime
              <input
                type="time"
                value={sleep.bedTime}
                onChange={(e) => updateSleep({ bedTime: e.target.value })}
                className="glass-input mt-1 w-full rounded-xl px-2 py-2 text-xs"
              />
            </label>
            <label className="text-xs text-muted">
              Wake time
              <input
                type="time"
                value={sleep.wakeTime}
                onChange={(e) => updateSleep({ wakeTime: e.target.value })}
                className="glass-input mt-1 w-full rounded-xl px-2 py-2 text-xs"
              />
            </label>
            <label className="text-xs text-muted">
              Hours
              <input
                type="number"
                step="0.1"
                min={0}
                max={16}
                value={sleep.hours}
                onChange={(e) => updateSleep({ hours: Number(e.target.value) })}
                className="glass-input mt-1 w-full rounded-xl px-2 py-2 text-xs"
              />
            </label>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Sleep Quality:</span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((q) => (
                <button
                  key={q}
                  onClick={() => updateSleep({ quality: q })}
                  className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${
                    sleep.quality >= q ? 'bg-indigo-500 text-white' : 'bg-slate-500/20 text-muted'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {recentSleep.length > 0 && (
            <div className="border-t border-slate-400/20 pt-3">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted">
                Recent Nights
              </p>
              <div className="flex flex-wrap gap-2">
                {recentSleep.map((s) => (
                  <span key={s.date} className="glass-subtle rounded-lg px-2.5 py-1 text-[11px] text-secondary">
                    {s.date.slice(5)}: <strong className="text-primary">{s.hours}h</strong> ({s.quality}/5)
                  </span>
                ))}
              </div>
            </div>
          )}
        </GlassCard>

        {/* Daily Mood Check-in & Gratitude */}
        <GlassCard className="space-y-4">
          <div className="flex items-center gap-2">
            <Smile className="h-5 w-5 text-amber-400" />
            <h3 className="font-display text-base font-semibold text-primary">
              Mood Check-In & Gratitude
            </h3>
          </div>

          <div className="flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((m) => {
              const active = moodLog.mood === m.tag;
              return (
                <button
                  key={m.tag}
                  onClick={() => updateMood({ mood: m.tag })}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                    active ? 'text-white shadow' : 'glass-subtle text-secondary hover:text-primary'
                  }`}
                  style={active ? { background: m.color } : undefined}
                >
                  <span>{m.emoji}</span>
                  <span>{m.tag}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs text-muted">Energy level:</span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((lv) => (
                <button
                  key={lv}
                  onClick={() => updateMood({ energy: lv })}
                  className={`h-8 w-8 rounded-lg text-xs font-semibold transition ${
                    moodLog.energy >= lv ? 'bg-amber-500 text-white' : 'bg-slate-500/20 text-muted'
                  }`}
                >
                  {lv}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs text-muted">
              <Heart className="mr-1 inline h-3.5 w-3.5 text-rose-400" />
              Gratitude Note
              <textarea
                rows={2}
                value={moodLog.gratitude}
                onChange={(e) => updateMood({ gratitude: e.target.value })}
                placeholder="Write 1–3 things you are grateful for today..."
                className="glass-input mt-1 w-full resize-none rounded-xl p-2.5 text-sm"
              />
            </label>
            <label className="block text-xs text-muted">
              Mind check-in note
              <textarea
                rows={2}
                value={moodLog.reflection}
                onChange={(e) => updateMood({ reflection: e.target.value })}
                placeholder="How does your mind feel right now?"
                className="glass-input mt-1 w-full resize-none rounded-xl p-2.5 text-sm"
              />
            </label>
          </div>
        </GlassCard>

        {/* Workout / Exercise Log + Optional Weight & Steps */}
        <GlassCard className="space-y-4">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-emerald-400" />
            <h3 className="font-display text-base font-semibold text-primary">
              Workout Log, Weight & Steps
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-2.5 rounded-xl bg-slate-500/10 p-3">
            <label className="text-xs text-muted">
              Weight (kg, optional)
              <input
                type="number"
                step="0.1"
                value={metric.weightKg ?? ''}
                onChange={(e) =>
                  updateMetric({ weightKg: e.target.value ? Number(e.target.value) : undefined })
                }
                placeholder="e.g. 70.5"
                className="glass-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs text-muted">
              <Footprints className="mr-1 inline h-3.5 w-3.5" />
              Steps (optional)
              <input
                type="number"
                value={metric.steps ?? ''}
                onChange={(e) =>
                  updateMetric({ steps: e.target.value ? Number(e.target.value) : undefined })
                }
                placeholder="e.g. 8500"
                className="glass-input mt-1 w-full rounded-lg px-2.5 py-1.5 text-sm"
              />
            </label>
          </div>

          <form onSubmit={addWorkout} className="grid grid-cols-2 gap-2 sm:grid-cols-6">
            <input
              value={wType}
              onChange={(e) => setWType(e.target.value)}
              placeholder="Workout type *"
              className="glass-input col-span-2 rounded-xl px-3 py-2 text-sm sm:col-span-3"
              required
            />
            <input
              type="number"
              value={wDuration}
              onChange={(e) => setWDuration(e.target.value)}
              placeholder="Min"
              className="glass-input rounded-xl px-2.5 py-2 text-sm"
            />
            <input
              type="number"
              value={wCalories}
              onChange={(e) => setWCalories(e.target.value)}
              placeholder="kcal"
              className="glass-input rounded-xl px-2.5 py-2 text-sm"
            />
            <button type="submit" className="btn-accent rounded-xl py-2 text-xs font-semibold">
              Log
            </button>
            <input
              value={wNotes}
              onChange={(e) => setWNotes(e.target.value)}
              placeholder="Notes (optional)..."
              className="glass-input col-span-2 rounded-xl px-3 py-2 text-xs sm:col-span-6"
            />
          </form>

          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {state.health.workouts.map((w) => (
              <div
                key={w.id}
                className="glass-subtle flex items-center justify-between gap-2 rounded-xl px-3 py-2"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-primary">
                    {w.type}{' '}
                    <span className="text-xs font-normal text-muted">
                      · {w.durationMin}m {w.calories ? `· ${w.calories} kcal` : ''} · {w.date}
                    </span>
                  </p>
                  {w.notes && <p className="truncate text-xs text-secondary">{w.notes}</p>}
                </div>
                <button
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      health: {
                        ...prev.health,
                        workouts: prev.health.workouts.filter((x) => x.id !== w.id),
                      },
                    }))
                  }
                  className="rounded-lg p-1 text-muted hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
