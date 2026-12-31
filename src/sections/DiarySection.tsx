import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Edit3,
  Heart,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { MOOD_OPTIONS } from '../data/constants';
import { formatDatePretty, uid } from '../lib/ist';
import type { DiaryEntry, MoodTag, PhotoMeta } from '../types/lifeos';
import { GlassCard, Modal, SectionHeader } from '../components/ui/GlassCard';
import { PhotoGalleryStrip, PhotoUploader } from '../components/PhotoUploader';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export const DiarySection: React.FC = () => {
  const { state, updateState, ist, selectedDiaryDate, setSelectedDiaryDate, notify } = useLifeOS();

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<MoodTag | 'All'>('All');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [viewMode, setViewMode] = useState<'date' | 'all'>('date');

  // Mini calendar month navigation
  const [calMonth, setCalMonth] = useState(() => selectedDiaryDate.slice(0, 7));
  const [cy, cm] = calMonth.split('-').map(Number);

  const dotsByDate = useMemo(() => {
    const map: Record<string, { count: number; photos: number }> = {};
    for (const entry of state.diary.entries) {
      if (!map[entry.date]) map[entry.date] = { count: 0, photos: 0 };
      map[entry.date].count += 1;
      map[entry.date].photos += entry.photos.length;
    }
    return map;
  }, [state.diary.entries]);

  const monthCells = useMemo(() => {
    const first = new Date(Date.UTC(cy, cm - 1, 1));
    const startWd = first.getUTCDay();
    const totalDays = new Date(Date.UTC(cy, cm, 0)).getUTCDate();
    const cells: ({ key: string; day: number } | null)[] = [];
    for (let i = 0; i < startWd; i++) cells.push(null);
    for (let d = 1; d <= totalDays; d++) {
      cells.push({
        key: `${cy}-${String(cm).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        day: d,
      });
    }
    return cells;
  }, [cy, cm]);

  const shiftMonth = (dir: -1 | 1) => {
    const dt = new Date(Date.UTC(cy, cm - 1 + dir, 1));
    setCalMonth(`${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}`);
  };

  // Filtered entries
  const visibleEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.diary.entries
      .filter((entry) => {
        if (viewMode === 'date' && !q && moodFilter === 'All' && !onlyFavs) {
          if (entry.date !== selectedDiaryDate) return false;
        }
        if (moodFilter !== 'All' && entry.mood !== moodFilter) return false;
        if (onlyFavs && !entry.favourite) return false;
        if (q && !`${entry.title} ${entry.content} ${entry.mood} ${entry.date}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));
  }, [moodFilter, onlyFavs, searchQuery, selectedDiaryDate, state.diary.entries, viewMode]);

  // Editor modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formDate, setFormDate] = useState(selectedDiaryDate);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formMood, setFormMood] = useState<MoodTag>('Calm');
  const [formFav, setFormFav] = useState(false);
  const [formPhotos, setFormPhotos] = useState<PhotoMeta[]>([]);

  const openNew = () => {
    setEditingId(null);
    setFormDate(selectedDiaryDate);
    setFormTitle('');
    setFormContent('');
    setFormMood('Calm');
    setFormFav(false);
    setFormPhotos([]);
    setModalOpen(true);
  };

  const openEdit = (entry: DiaryEntry) => {
    setEditingId(entry.id);
    setFormDate(entry.date);
    setFormTitle(entry.title);
    setFormContent(entry.content);
    setFormMood(entry.mood);
    setFormFav(entry.favourite);
    setFormPhotos(entry.photos);
    setModalOpen(true);
  };

  const saveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() && !formContent.trim()) return;
    const nowIso = new Date().toISOString();
    updateState((prev) => {
      if (editingId) {
        return {
          ...prev,
          diary: {
            entries: prev.diary.entries.map((item) =>
              item.id === editingId
                ? {
                    ...item,
                    date: formDate,
                    title: formTitle.trim() || 'Untitled Entry',
                    content: formContent.trim(),
                    mood: formMood,
                    favourite: formFav,
                    photos: formPhotos,
                    updatedAt: nowIso,
                  }
                : item
            ),
          },
        };
      }
      const next: DiaryEntry = {
        id: uid('dry'),
        date: formDate,
        time: ist.timeShort,
        title: formTitle.trim() || 'Untitled Entry',
        content: formContent.trim(),
        mood: formMood,
        favourite: formFav,
        photos: formPhotos,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      return {
        ...prev,
        diary: { entries: [next, ...prev.diary.entries] },
      };
    });
    setSelectedDiaryDate(formDate);
    setCalMonth(formDate.slice(0, 7));
    setModalOpen(false);
    notify(editingId ? 'Diary entry updated' : 'Diary entry saved');
  };

  const toggleFav = (id: string) => {
    updateState((prev) => ({
      ...prev,
      diary: {
        entries: prev.diary.entries.map((e) =>
          e.id === id ? { ...e, favourite: !e.favourite } : e
        ),
      },
    }));
  };

  const deleteEntry = (id: string) => {
    updateState((prev) => ({
      ...prev,
      diary: { entries: prev.diary.entries.filter((e) => e.id !== id) },
    }));
    notify('Diary entry deleted', 'info');
  };

  const totalPhotos = state.diary.entries.reduce((s, e) => s + e.photos.length, 0);

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Personal Diary (Date-by-Date)"
        subtitle="Multiple entries per date, mood tags, favourites & multi-photo gallery strips"
        badge={`${state.diary.entries.length} Entries · ${totalPhotos} Photos`}
        right={
          <button
            onClick={openNew}
            className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            New Entry for {selectedDiaryDate}
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Dedicated Date Picker & Calendar History */}
        <GlassCard className="lg:col-span-4 space-y-4 h-fit">
          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wide text-muted">
              Jump to Date
            </label>
            <input
              type="date"
              value={selectedDiaryDate}
              onChange={(e) => {
                if (e.target.value) {
                  setSelectedDiaryDate(e.target.value);
                  setCalMonth(e.target.value.slice(0, 7));
                  setViewMode('date');
                }
              }}
              className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>

          {/* Calendar History Grid */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <button onClick={() => shiftMonth(-1)} className="glass-subtle rounded-lg p-1 hover:bg-white/15" aria-label="Previous month">
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-display text-sm font-bold text-primary">
                {MONTH_NAMES[cm - 1]} {cy}
              </span>
              <button onClick={() => shiftMonth(1)} className="glass-subtle rounded-lg p-1 hover:bg-white/15" aria-label="Next month">
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-7 text-center text-[10px] font-semibold text-muted mb-1">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <span key={i}>{d}</span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {monthCells.map((cell, idx) => {
                if (!cell) return <div key={`empty-${idx}`} />;
                const info = dotsByDate[cell.key];
                const isSelected = cell.key === selectedDiaryDate && viewMode === 'date';
                const isToday = cell.key === ist.dateKey;
                return (
                  <button
                    key={cell.key}
                    onClick={() => {
                      setSelectedDiaryDate(cell.key);
                      setViewMode('date');
                    }}
                    className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-medium transition ${
                      isSelected
                        ? 'text-white shadow'
                        : isToday
                          ? 'ring-1 ring-amber-400 text-primary bg-amber-400/10'
                          : 'text-secondary hover:bg-white/10'
                    }`}
                    style={isSelected ? { background: 'var(--accent)' } : undefined}
                  >
                    <span>{cell.day}</span>
                    {info && (
                      <span className="absolute bottom-1 flex gap-0.5">
                        <span className="h-1 w-1 rounded-full bg-emerald-400" />
                        {info.photos > 0 && <span className="h-1 w-1 rounded-full bg-amber-300" />}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => {
                setSelectedDiaryDate(ist.dateKey);
                setCalMonth(ist.monthKey);
                setViewMode('date');
              }}
              className="glass-subtle flex-1 rounded-xl py-2 text-xs font-medium text-primary hover:bg-white/15"
            >
              Today
            </button>
            <button
              onClick={() => setViewMode(viewMode === 'all' ? 'date' : 'all')}
              className={`flex-1 rounded-xl py-2 text-xs font-medium transition ${
                viewMode === 'all' ? 'btn-accent' : 'glass-subtle text-secondary hover:text-primary'
              }`}
            >
              {viewMode === 'all' ? 'Showing All Dates' : 'View All History'}
            </button>
          </div>
        </GlassCard>

        {/* Right: Search, Mood Filter & Entries */}
        <div className="lg:col-span-8 space-y-4">
          <GlassCard className="space-y-3">
            <div className="flex flex-wrap gap-2">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search diary titles, text, moods, or dates..."
                  className="glass-input w-full rounded-xl py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <button
                onClick={() => setOnlyFavs((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                  onlyFavs ? 'bg-rose-500 text-white' : 'glass-subtle text-secondary hover:text-primary'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${onlyFavs ? 'fill-white' : ''}`} />
                Favourites
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              <button
                onClick={() => setMoodFilter('All')}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${moodFilter === 'All' ? 'bg-white/25 text-primary' : 'glass-subtle text-muted'}`}
              >
                All Moods
              </button>
              {MOOD_OPTIONS.map((m) => (
                <button
                  key={m.tag}
                  onClick={() => setMoodFilter(moodFilter === m.tag ? 'All' : m.tag)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    moodFilter === m.tag ? 'text-white shadow' : 'glass-subtle text-secondary'
                  }`}
                  style={moodFilter === m.tag ? { background: m.color } : undefined}
                >
                  {m.emoji} {m.tag}
                </button>
              ))}
            </div>
          </GlassCard>

          <div className="flex items-center justify-between px-1">
            <h3 className="font-display text-base font-semibold text-primary">
              {viewMode === 'date' && !searchQuery && moodFilter === 'All' && !onlyFavs
                ? formatDatePretty(selectedDiaryDate)
                : 'Matching Diary Entries'}
            </h3>
            <span className="text-xs text-muted">{visibleEntries.length} found</span>
          </div>

          {visibleEntries.length === 0 ? (
            <GlassCard className="py-12 text-center">
              <p className="text-sm font-medium text-primary">No diary entries here yet</p>
              <p className="mt-1 text-xs text-muted">
                Start writing a memory for {formatDatePretty(selectedDiaryDate)} and attach photos.
              </p>
              <button
                onClick={openNew}
                className="btn-accent mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" /> Write Diary Entry
              </button>
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {visibleEntries.map((entry) => {
                const moodMeta = MOOD_OPTIONS.find((m) => m.tag === entry.mood);
                return (
                  <GlassCard key={entry.id} className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-base font-bold text-primary">
                            {entry.title}
                          </h4>
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold text-white"
                            style={{ background: moodMeta?.color || 'var(--accent)' }}
                          >
                            {moodMeta?.emoji} {entry.mood}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {formatDatePretty(entry.date)} · {entry.time} IST
                        </p>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => toggleFav(entry.id)}
                          className={`rounded-lg p-1.5 transition ${
                            entry.favourite ? 'text-rose-400' : 'text-muted hover:text-rose-400'
                          }`}
                          aria-label="Toggle favourite"
                        >
                          <Heart className={`h-4 w-4 ${entry.favourite ? 'fill-rose-400' : ''}`} />
                        </button>
                        <button
                          onClick={() => openEdit(entry)}
                          className="rounded-lg p-1.5 text-muted hover:bg-white/10 hover:text-primary"
                          aria-label="Edit entry"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => deleteEntry(entry.id)}
                          className="rounded-lg p-1.5 text-muted hover:bg-rose-500/15 hover:text-rose-400"
                          aria-label="Delete entry"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-secondary">
                      {entry.content}
                    </p>

                    <PhotoGalleryStrip photos={entry.photos} />
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Diary Entry Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Diary Entry' : 'New Diary Entry'}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={saveEntry} className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="text-xs text-muted">
              Date
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                required
              />
            </label>
            <label className="text-xs text-muted">
              Mood
              <select
                value={formMood}
                onChange={(e) => setFormMood(e.target.value as MoodTag)}
                className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
              >
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.tag} value={m.tag}>
                    {m.emoji} {m.tag}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-xs text-muted">
            Entry Title
            <input
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              placeholder="A moment worth remembering..."
              className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
              required
            />
          </label>

          <label className="block text-xs text-muted">
            Content
            <textarea
              rows={6}
              value={formContent}
              onChange={(e) => setFormContent(e.target.value)}
              placeholder="Write freely about your day, thoughts, feelings, and moments..."
              className="glass-input mt-1 w-full resize-none rounded-xl p-3 text-sm leading-relaxed"
              required
            />
          </label>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-secondary">
            <input
              type="checkbox"
              checked={formFav}
              onChange={(e) => setFormFav(e.target.checked)}
              className="rounded accent-rose-500"
            />
            Mark as Favourite memory
          </label>

          <PhotoUploader
            photos={formPhotos}
            onChange={setFormPhotos}
            multiple
            label="Upload Multiple Photos"
          />

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="glass-subtle rounded-xl px-4 py-2 text-xs font-medium text-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold">
              {editingId ? 'Save Changes' : 'Save Diary Entry'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
