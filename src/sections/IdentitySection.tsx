import React, { useMemo, useState } from 'react';
import { Edit3, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { IDENTITY_SUBSECTIONS } from '../data/constants';
import { uid } from '../lib/ist';
import type { IdentityEntry, IdentitySectionId, PhotoMeta } from '../types/lifeos';
import { GlassCard, Modal, SectionHeader } from '../components/ui/GlassCard';
import { PhotoGalleryStrip, PhotoUploader } from '../components/PhotoUploader';
import { ResumeCertificationsSection } from '../components/ResumeCertificationsSection';

export const IdentitySection: React.FC = () => {
  const { state, updateState, ist, notify } = useLifeOS();
  const [selectedId, setSelectedId] = useState<IdentitySectionId>('self-identity');

  const meta = IDENTITY_SUBSECTIONS.find((s) => s.id === selectedId)!;

  // Editor state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [entryDate, setEntryDate] = useState(ist.dateKey);
  const [entryTitle, setEntryTitle] = useState('');
  const [entryContent, setEntryContent] = useState('');
  const [promptTag, setPromptTag] = useState('Daily');
  const [entryPhotos, setEntryPhotos] = useState<PhotoMeta[]>([]);

  const sectionEntries = useMemo(
    () =>
      state.identity.entries
        .filter((e) => e.sectionId === selectedId)
        .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)),
    [selectedId, state.identity.entries]
  );

  const openNew = () => {
    setEditingId(null);
    setEntryDate(ist.dateKey);
    setEntryTitle('');
    setEntryContent('');
    setPromptTag('Daily');
    setEntryPhotos([]);
    setModalOpen(true);
  };

  const openEdit = (entry: IdentityEntry) => {
    setEditingId(entry.id);
    setEntryDate(entry.date);
    setEntryTitle(entry.title);
    setEntryContent(entry.content);
    setPromptTag(entry.promptTag || 'Daily');
    setEntryPhotos(entry.photos);
    setModalOpen(true);
  };

  const saveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!entryTitle.trim() && !entryContent.trim()) return;
    const nowIso = new Date().toISOString();
    updateState((prev) => {
      if (editingId) {
        return {
          ...prev,
          identity: {
            entries: prev.identity.entries.map((item) =>
              item.id === editingId
                ? {
                    ...item,
                    date: entryDate,
                    title: entryTitle.trim() || 'Untitled Reflection',
                    content: entryContent.trim(),
                    promptTag: selectedId === 'periodic-reflection' ? promptTag : undefined,
                    photos: entryPhotos,
                    updatedAt: nowIso,
                  }
                : item
            ),
          },
        };
      }
      return {
        ...prev,
        identity: {
          entries: [
            {
              id: uid('ide'),
              sectionId: selectedId,
              date: entryDate,
              title: entryTitle.trim() || 'Untitled Reflection',
              content: entryContent.trim(),
              promptTag: selectedId === 'periodic-reflection' ? promptTag : undefined,
              photos: entryPhotos,
              createdAt: nowIso,
              updatedAt: nowIso,
            },
            ...prev.identity.entries,
          ],
        },
      };
    });
    setModalOpen(false);
    notify(editingId ? 'Reflection updated' : 'Reflection saved');
  };

  const deleteEntry = (id: string) => {
    updateState((prev) => ({
      ...prev,
      identity: { entries: prev.identity.entries.filter((e) => e.id !== id) },
    }));
    notify('Entry removed', 'info');
  };

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Self-Reflection"
        subtitle="Understand yourself · Reflect · Evolve"
        badge={`${state.identity.entries.length} Total Reflections`}
        right={
          <button
            onClick={openNew}
            className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            New Entry in #{meta.order}
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: 10 Journal Subsections */}
        <GlassCard className="lg:col-span-4 space-y-1.5 p-3">
          {IDENTITY_SUBSECTIONS.map((sub) => {
            const active = sub.id === selectedId;
            const count = state.identity.entries.filter((e) => e.sectionId === sub.id).length;
            return (
              <button
                key={sub.id}
                onClick={() => setSelectedId(sub.id)}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left text-xs sm:text-sm transition ${
                  active ? 'text-white shadow-md' : 'text-secondary hover:bg-white/10 hover:text-primary'
                }`}
                style={active ? { background: sub.accent } : undefined}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[10px] font-bold ${
                      active ? 'bg-white/25 text-white' : 'bg-slate-500/20 text-muted'
                    }`}
                  >
                    {sub.order}
                  </span>
                  <span className="truncate font-medium">{sub.title}</span>
                </div>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    active ? 'bg-white/25 text-white' : 'bg-slate-500/20 text-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </GlassCard>

        {/* Right: Active Subsection Entries */}
        <div className="lg:col-span-8 space-y-4">
          <GlassCard className="border-l-4" style={{ borderLeftColor: meta.accent }}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4" style={{ color: meta.accent }} />
                  <h2 className="font-display text-lg font-bold text-primary">
                    {meta.order}. {meta.title}
                  </h2>
                </div>
                <p className="mt-1 text-xs sm:text-sm text-secondary">{meta.prompt}</p>
              </div>
              <button
                onClick={openNew}
                className="btn-accent inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" /> Add Entry
              </button>
            </div>
          </GlassCard>

          {sectionEntries.length === 0 ? (
            <GlassCard className="py-10 text-center">
              <p className="text-sm font-medium text-primary">No entries in {meta.title} yet</p>
              <p className="mt-1 text-xs text-muted">
                Capture your dated thoughts and optional photos to build your living self-journal.
              </p>
              <button
                onClick={openNew}
                className="btn-accent mt-4 inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Plus className="h-4 w-4" /> Write First Entry
              </button>
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {sectionEntries.map((entry) => (
                <GlassCard key={entry.id} className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-primary">{entry.title}</h3>
                        <span className="rounded-full bg-slate-500/20 px-2 py-0.5 text-[10px] font-medium text-muted">
                          {entry.date}
                        </span>
                        {entry.promptTag && (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                            style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                          >
                            {entry.promptTag}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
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
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Resume & Certifications (Profile / About Area) */}
      <div className="pt-4">
        <ResumeCertificationsSection id="profile-resume-certifications" />
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? `Edit — ${meta.title}` : `New Entry — ${meta.title}`}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={saveEntry} className="space-y-3">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="text-xs text-muted">
              Date
              <input
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                required
              />
            </label>
            {selectedId === 'periodic-reflection' && (
              <label className="text-xs text-muted">
                Reflection Cadence
                <select
                  value={promptTag}
                  onChange={(e) => setPromptTag(e.target.value)}
                  className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
                >
                  <option>Daily</option>
                  <option>Weekly</option>
                  <option>Monthly</option>
                  <option>Yearly</option>
                </select>
              </label>
            )}
          </div>
          <label className="block text-xs text-muted">
            Title
            <input
              value={entryTitle}
              onChange={(e) => setEntryTitle(e.target.value)}
              placeholder="Give this reflection a meaningful title..."
              className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
              required
            />
          </label>
          <label className="block text-xs text-muted">
            Reflection
            <textarea
              rows={6}
              value={entryContent}
              onChange={(e) => setEntryContent(e.target.value)}
              placeholder={meta.prompt}
              className="glass-input mt-1 w-full resize-none rounded-xl p-3 text-sm leading-relaxed"
              required
            />
          </label>
          <PhotoUploader
            photos={entryPhotos}
            onChange={setEntryPhotos}
            multiple
            label="Attach Optional Photos"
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
              {editingId ? 'Save Changes' : 'Save Reflection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
