import React, { useState } from 'react';
import { Award, Check, Flame, Plus, Trash2, Trophy } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { CHALLENGE_CATEGORIES, CHALLENGE_TEMPLATES } from '../../data/constants';
import { addDaysToDateKey, computeStreak, uid } from '../../lib/ist';
import type { ChallengeCategory, ChallengeItem, ChallengeTemplate } from '../../types/lifeos';
import { GlassCard } from '../../components/ui/GlassCard';
import { ProgressBar } from '../../components/ui/ProgressBar';

export const ChallengesSubSection: React.FC = () => {
  const { state, updateState, ist, notify } = useLifeOS();
  const [view, setView] = useState<'active' | 'completed'>('active');

  const [title, setTitle] = useState('');
  const [template, setTemplate] = useState<ChallengeTemplate>('21-day');
  const [customDays, setCustomDays] = useState('14');
  const [category, setCategory] = useState<ChallengeCategory>('Daily consistency');
  const [startDate, setStartDate] = useState(ist.dateKey);
  const [reward, setReward] = useState('');
  const [notes, setNotes] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const selectedTemplateDays =
    template === 'Custom'
      ? Math.max(1, Number(customDays) || 14)
      : CHALLENGE_TEMPLATES.find((t) => t.id === template)?.days || 21;

  const endDate = addDaysToDateKey(startDate, selectedTemplateDays - 1);

  const addChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const item: ChallengeItem = {
      id: uid('chl'),
      title: title.trim(),
      template,
      category,
      startDate,
      endDate,
      totalDays: selectedTemplateDays,
      completedDates: [],
      reward: reward.trim() || 'Celebrate your consistency!',
      status: 'active',
      notes: notes.trim(),
    };
    updateState((prev) => ({
      ...prev,
      calendar: {
        ...prev.calendar,
        challenges: [item, ...prev.calendar.challenges],
      },
    }));
    setTitle('');
    setReward('');
    setNotes('');
    setExpandedId(item.id);
    notify('Challenge started!');
  };

  const toggleDay = (challengeId: string, dayKey: string) => {
    updateState((prev) => ({
      ...prev,
      calendar: {
        ...prev.calendar,
        challenges: prev.calendar.challenges.map((ch) => {
          if (ch.id !== challengeId) return ch;
          const exists = ch.completedDates.includes(dayKey);
          const nextDates = exists
            ? ch.completedDates.filter((d) => d !== dayKey)
            : [...ch.completedDates, dayKey].sort();
          const completed = nextDates.length >= ch.totalDays;
          return {
            ...ch,
            completedDates: nextDates,
            status: completed ? 'completed' : 'active',
          };
        }),
      },
    }));
  };

  const deleteChallenge = (id: string) => {
    updateState((prev) => ({
      ...prev,
      calendar: {
        ...prev.calendar,
        challenges: prev.calendar.challenges.filter((ch) => ch.id !== id),
      },
    }));
  };

  const activeCount = state.calendar.challenges.filter((c) => c.status === 'active').length;
  const completedList = state.calendar.challenges.filter((c) => c.status === 'completed');
  const visible = state.calendar.challenges.filter((c) => c.status === view);

  return (
    <div className="space-y-4">
      {/* Create challenge card */}
      <GlassCard>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-base font-semibold text-primary">
            Launch a New Challenge
          </h3>
          <span className="text-xs text-muted">
            {startDate} → {endDate} ({selectedTemplateDays} days)
          </span>
        </div>
        <form onSubmit={addChallenge} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Challenge name *"
            className="glass-input rounded-xl px-3 py-2 text-sm lg:col-span-2"
            required
          />
          <select
            value={template}
            onChange={(e) => setTemplate(e.target.value as ChallengeTemplate)}
            className="glass-input rounded-xl px-2.5 py-2 text-sm"
          >
            {CHALLENGE_TEMPLATES.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
          {template === 'Custom' ? (
            <input
              type="number"
              min={1}
              max={730}
              value={customDays}
              onChange={(e) => setCustomDays(e.target.value)}
              placeholder="Days"
              className="glass-input rounded-xl px-2.5 py-2 text-sm"
            />
          ) : (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ChallengeCategory)}
              className="glass-input rounded-xl px-2.5 py-2 text-sm"
            >
              {CHALLENGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          )}
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="glass-input rounded-xl px-2.5 py-2 text-sm"
          />
          <button type="submit" className="btn-accent inline-flex items-center justify-center gap-1 rounded-xl py-2 text-sm font-semibold">
            <Plus className="h-4 w-4" /> Start
          </button>

          {template === 'Custom' && (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ChallengeCategory)}
              className="glass-input rounded-xl px-2.5 py-2 text-sm"
            >
              {CHALLENGE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          )}
          <input
            value={reward}
            onChange={(e) => setReward(e.target.value)}
            placeholder="Reward / achievement unlocked..."
            className={`glass-input rounded-xl px-3 py-2 text-sm ${template === 'Custom' ? 'lg:col-span-2' : 'lg:col-span-3'}`}
          />
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Rules & motivation notes..."
            className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2 lg:col-span-3"
          />
        </form>
      </GlassCard>

      {/* Active / Completed Toggle + Achievements Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-xl bg-slate-500/15 p-0.5 text-xs font-semibold">
          <button
            onClick={() => setView('active')}
            className={`rounded-lg px-3.5 py-1.5 transition ${view === 'active' ? 'bg-white/20 text-primary shadow' : 'text-muted'}`}
          >
            Active ({activeCount})
          </button>
          <button
            onClick={() => setView('completed')}
            className={`rounded-lg px-3.5 py-1.5 transition ${view === 'completed' ? 'bg-white/20 text-primary shadow' : 'text-muted'}`}
          >
            Completed ({completedList.length})
          </button>
        </div>

        <div className="glass-subtle inline-flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs">
          <Trophy className="h-4 w-4 text-amber-400" />
          <span className="text-secondary">
            Achievements earned: <strong className="text-primary">{completedList.length}</strong>
          </span>
        </div>
      </div>

      {/* Challenge Cards */}
      <div className="space-y-3">
        {visible.length === 0 && (
          <GlassCard className="py-8 text-center text-sm text-muted">
            {view === 'active'
              ? 'No active challenges yet — launch one above!'
              : 'Completed challenges and rewards will appear here.'}
          </GlassCard>
        )}

        {visible.map((ch) => {
          const pct = ch.totalDays > 0 ? (ch.completedDates.length / ch.totalDays) * 100 : 0;
          const streak = computeStreak(ch.completedDates, ist.dateKey);
          const doneToday = ch.completedDates.includes(ist.dateKey);
          const isExpanded = expandedId === ch.id;
          const maxChecklistPreview = Math.min(ch.totalDays, 90);

          return (
            <GlassCard key={ch.id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-display text-base font-bold text-primary">{ch.title}</h4>
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                    >
                      {ch.template} · {ch.category}
                    </span>
                    {ch.status === 'completed' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                        <Award className="h-3 w-3" /> Completed
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    {ch.startDate} → {ch.endDate} · Reward: <span className="text-secondary">{ch.reward}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-400">
                    <Flame className="h-3.5 w-3.5" /> {streak}d streak
                  </span>
                  <button
                    onClick={() => toggleDay(ch.id, ist.dateKey)}
                    className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                      doneToday ? 'bg-emerald-500 text-white' : 'btn-accent'
                    }`}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {doneToday ? 'Done Today' : 'Tick Today'}
                  </button>
                  <button
                    onClick={() => deleteChallenge(ch.id)}
                    className="rounded-lg p-1.5 text-muted hover:text-rose-400"
                    aria-label="Delete challenge"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-secondary">
                    {ch.completedDates.length} / {ch.totalDays} days completed
                  </span>
                  <span className="font-semibold text-primary">{Math.round(pct)}%</span>
                </div>
                <ProgressBar value={pct} color={ch.status === 'completed' ? '#10b981' : 'var(--accent)'} />
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => setExpandedId(isExpanded ? null : ch.id)}
                  className="text-xs font-medium hover:underline"
                  style={{ color: 'var(--accent)' }}
                >
                  {isExpanded ? 'Hide daily checklist' : 'Show daily checklist'}
                </button>
                {ch.notes && <span className="truncate max-w-xs text-[11px] text-muted">{ch.notes}</span>}
              </div>

              {isExpanded && (
                <div className="grid grid-cols-7 gap-1.5 border-t border-slate-400/20 pt-3 sm:grid-cols-10 md:grid-cols-14">
                  {Array.from({ length: maxChecklistPreview }, (_, i) => {
                    const dayKey = addDaysToDateKey(ch.startDate, i);
                    const checked = ch.completedDates.includes(dayKey);
                    const isToday = dayKey === ist.dateKey;
                    return (
                      <button
                        key={dayKey}
                        onClick={() => toggleDay(ch.id, dayKey)}
                        title={`Day ${i + 1} (${dayKey})`}
                        className={`flex h-8 flex-col items-center justify-center rounded-lg border text-[10px] font-semibold transition ${
                          checked
                            ? 'border-transparent bg-emerald-500 text-white'
                            : isToday
                              ? 'border-amber-400 bg-amber-400/15 text-amber-300'
                              : 'border-slate-400/25 bg-slate-500/10 text-muted hover:border-slate-300'
                        }`}
                      >
                        D{i + 1}
                      </button>
                    );
                  })}
                  {ch.totalDays > maxChecklistPreview && (
                    <span className="col-span-full text-[11px] text-muted pt-1">
                      Showing first {maxChecklistPreview} days of {ch.totalDays}. Use “Tick Today” for ongoing days!
                    </span>
                  )}
                </div>
              )}
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
