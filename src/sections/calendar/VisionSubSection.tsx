import React, { useState } from 'react';
import { Check, MailOpen, Plus, Quote, Sparkles, Target, Trash2 } from 'lucide-react';
import { useLifeOS } from '../../context/LifeOSContext';
import { VISION_AREAS } from '../../data/constants';
import { uid } from '../../lib/ist';
import type { PhotoMeta, VisionAreaKey, VisionMilestone } from '../../types/lifeos';
import { GlassCard } from '../../components/ui/GlassCard';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { PhotoUploader, StoredImage } from '../../components/PhotoUploader';

export const VisionSubSection: React.FC = () => {
  const { state, updateState, ist, notify } = useLifeOS();
  const vision = state.calendar.vision;

  const updateVision = (patch: Partial<typeof vision>) => {
    updateState((prev) => ({
      ...prev,
      calendar: {
        ...prev.calendar,
        vision: { ...prev.calendar.vision, ...patch },
      },
    }));
  };

  // Values
  const [newValue, setNewValue] = useState('');
  const addValue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValue.trim()) return;
    updateVision({ valuesAndPriorities: [...vision.valuesAndPriorities, newValue.trim()] });
    setNewValue('');
  };

  // Vision Board items with image upload
  const [boardTitle, setBoardTitle] = useState('');
  const [boardArea, setBoardArea] = useState<VisionAreaKey>('Dream Lifestyle');
  const [boardCaption, setBoardCaption] = useState('');
  const [boardPhoto, setBoardPhoto] = useState<PhotoMeta[]>([]);

  const addBoardItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!boardTitle.trim()) return;
    updateVision({
      boardItems: [
        {
          id: uid('vb'),
          title: boardTitle.trim(),
          area: boardArea,
          caption: boardCaption.trim(),
          photo: boardPhoto[0],
          createdAt: ist.dateKey,
        },
        ...vision.boardItems,
      ],
    });
    setBoardTitle('');
    setBoardCaption('');
    setBoardPhoto([]);
    notify('Added to vision board');
  };

  // Quotes
  const [qText, setQText] = useState('');
  const [qAuthor, setQAuthor] = useState('');
  const addQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim()) return;
    updateVision({
      quotes: [...vision.quotes, { id: uid('vq'), text: qText.trim(), author: qAuthor.trim() || 'Unknown' }],
    });
    setQText('');
    setQAuthor('');
  };

  // Milestones
  const [mTitle, setMTitle] = useState('');
  const [mHorizon, setMHorizon] = useState<VisionMilestone['horizon']>('1-year');
  const [mArea, setMArea] = useState<VisionAreaKey>('Career');
  const addMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mTitle.trim()) return;
    updateVision({
      milestones: [
        ...vision.milestones,
        { id: uid('vm'), title: mTitle.trim(), horizon: mHorizon, area: mArea, progress: 0, done: false },
      ],
    });
    setMTitle('');
    notify('Future milestone added');
  };

  // Letters to future self
  const [lTitle, setLTitle] = useState('');
  const [lOpenDate, setLOpenDate] = useState('2028-01-01');
  const [lContent, setLContent] = useState('');
  const addLetter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lTitle.trim() || !lContent.trim()) return;
    updateVision({
      letters: [
        { id: uid('let'), title: lTitle.trim(), writtenDate: ist.dateKey, openDate: lOpenDate, content: lContent.trim() },
        ...vision.letters,
      ],
    });
    setLTitle('');
    setLContent('');
    notify('Letter sealed for future self');
  };

  const avgMilestoneProgress = vision.milestones.length
    ? vision.milestones.reduce((s, m) => s + (m.done ? 100 : m.progress), 0) / vision.milestones.length
    : 0;

  return (
    <div className="space-y-5">
      {/* Personal Vision Statement + Overall Progress */}
      <GlassCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" style={{ color: 'var(--accent)' }} />
            <h3 className="font-display text-base font-bold text-primary">
              Personal Vision Statement
            </h3>
          </div>
          <span className="text-xs font-semibold text-primary">
            Vision Progress: {Math.round(avgMilestoneProgress)}%
          </span>
        </div>
        <ProgressBar value={avgMilestoneProgress} />
        <textarea
          rows={3}
          value={vision.statement}
          onChange={(e) => updateVision({ statement: e.target.value })}
          placeholder="Write the overarching compass for your life..."
          className="glass-input w-full resize-none rounded-xl p-3 text-sm leading-relaxed"
        />
      </GlassCard>

      {/* 1 / 3 / 5 / 10-year horizons */}
      <GlassCard className="space-y-3">
        <h3 className="font-display text-base font-semibold text-primary">
          Time Horizons (1 · 3 · 5 · 10 Years)
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {(['1-year', '3-year', '5-year', '10-year'] as const).map((hk) => (
            <label key={hk} className="block text-xs font-semibold uppercase tracking-wide text-muted">
              {hk.replace('-', ' ')} Horizon
              <textarea
                rows={3}
                value={vision.horizons[hk]}
                onChange={(e) =>
                  updateVision({
                    horizons: { ...vision.horizons, [hk]: e.target.value },
                  })
                }
                className="glass-input mt-1 w-full resize-none rounded-xl p-2.5 text-sm font-normal normal-case tracking-normal"
              />
            </label>
          ))}
        </div>
      </GlassCard>

      {/* 9 Life Areas */}
      <GlassCard className="space-y-3">
        <h3 className="font-display text-base font-semibold text-primary">Life Areas Blueprint</h3>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {VISION_AREAS.map((area) => (
            <label key={area} className="glass-subtle block rounded-xl p-3 text-xs">
              <span className="font-semibold text-primary">{area}</span>
              <textarea
                rows={3}
                value={vision.lifeAreas[area] || ''}
                onChange={(e) =>
                  updateVision({
                    lifeAreas: { ...vision.lifeAreas, [area]: e.target.value },
                  })
                }
                placeholder={`Describe your ideal ${area.toLowerCase()}...`}
                className="glass-input mt-1.5 w-full resize-none rounded-lg p-2 text-xs"
              />
            </label>
          ))}
        </div>
      </GlassCard>

      {/* Vision Board with Image Uploads */}
      <GlassCard className="space-y-4">
        <h3 className="font-display text-base font-semibold text-primary">
          Vision Board (with Image Uploads)
        </h3>
        <form onSubmit={addBoardItem} className="space-y-2.5 rounded-xl bg-slate-500/10 p-3">
          <div className="grid gap-2.5 sm:grid-cols-3">
            <input value={boardTitle} onChange={(e) => setBoardTitle(e.target.value)} placeholder="Title *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
            <select value={boardArea} onChange={(e) => setBoardArea(e.target.value as VisionAreaKey)} className="glass-input rounded-xl px-2.5 py-2 text-sm">
              {VISION_AREAS.map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <input value={boardCaption} onChange={(e) => setBoardCaption(e.target.value)} placeholder="Caption / feeling..." className="glass-input rounded-xl px-3 py-2 text-sm" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <PhotoUploader
              photos={boardPhoto}
              onChange={setBoardPhoto}
              multiple={false}
              label="Upload Vision Image"
              compact
            />
            <button type="submit" className="btn-accent rounded-xl px-4 py-2 text-xs font-semibold">
              Add Card to Board
            </button>
          </div>
        </form>

        {vision.boardItems.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {vision.boardItems.map((item) => (
              <div key={item.id} className="glass-subtle overflow-hidden rounded-2xl">
                {item.photo && (
                  <StoredImage photo={item.photo} className="h-40 w-full object-cover" />
                )}
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                        {item.area}
                      </span>
                      <h4 className="mt-1 font-semibold text-sm text-primary">{item.title}</h4>
                    </div>
                    <button
                      onClick={() => updateVision({ boardItems: vision.boardItems.filter((x) => x.id !== item.id) })}
                      className="text-muted hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {item.caption && <p className="mt-1 text-xs text-secondary">{item.caption}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Values & Inspirational Quotes */}
      <div className="grid gap-5 lg:grid-cols-2">
        <GlassCard className="space-y-3">
          <h3 className="font-display text-base font-semibold text-primary">
            Personal Values & Life Priorities
          </h3>
          <form onSubmit={addValue} className="flex gap-2">
            <input value={newValue} onChange={(e) => setNewValue(e.target.value)} placeholder="Add core value..." className="glass-input flex-1 rounded-xl px-3 py-2 text-sm" />
            <button type="submit" className="btn-accent rounded-xl px-3 py-2 text-xs font-semibold">
              <Plus className="h-4 w-4" />
            </button>
          </form>
          <div className="flex flex-wrap gap-2">
            {vision.valuesAndPriorities.map((v, idx) => (
              <span
                key={`${v}-${idx}`}
                className="glass-subtle inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-primary"
              >
                {v}
                <button
                  onClick={() =>
                    updateVision({
                      valuesAndPriorities: vision.valuesAndPriorities.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-muted hover:text-rose-400"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="space-y-3">
          <div className="flex items-center gap-2">
            <Quote className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <h3 className="font-display text-base font-semibold text-primary">Inspirational Quotes</h3>
          </div>
          <form onSubmit={addQuote} className="grid gap-2 sm:grid-cols-5">
            <input value={qText} onChange={(e) => setQText(e.target.value)} placeholder="Quote text *" className="glass-input rounded-xl px-3 py-2 text-xs sm:col-span-3" required />
            <input value={qAuthor} onChange={(e) => setQAuthor(e.target.value)} placeholder="Author" className="glass-input rounded-xl px-2.5 py-2 text-xs" />
            <button type="submit" className="btn-accent rounded-xl py-2 text-xs font-semibold">Add</button>
          </form>
          <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
            {vision.quotes.map((q) => (
              <div key={q.id} className="glass-subtle flex items-start justify-between gap-2 rounded-xl p-2.5">
                <p className="text-xs italic text-primary">
                  “{q.text}” <span className="not-italic text-muted">— {q.author}</span>
                </p>
                <button
                  onClick={() => updateVision({ quotes: vision.quotes.filter((x) => x.id !== q.id) })}
                  className="text-muted hover:text-rose-400"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      {/* Future Milestones */}
      <GlassCard className="space-y-3">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <h3 className="font-display text-base font-semibold text-primary">Future Milestones</h3>
        </div>
        <form onSubmit={addMilestone} className="grid gap-2.5 sm:grid-cols-4">
          <input value={mTitle} onChange={(e) => setMTitle(e.target.value)} placeholder="Milestone *" className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2" required />
          <select value={mHorizon} onChange={(e) => setMHorizon(e.target.value as VisionMilestone['horizon'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
            <option value="1-year">1-year</option>
            <option value="3-year">3-year</option>
            <option value="5-year">5-year</option>
            <option value="10-year">10-year</option>
          </select>
          <div className="flex gap-2">
            <select value={mArea} onChange={(e) => setMArea(e.target.value as VisionAreaKey)} className="glass-input flex-1 rounded-xl px-2 py-2 text-xs">
              {VISION_AREAS.map((a) => (
                <option key={a}>{a}</option>
              ))}
            </select>
            <button type="submit" className="btn-accent rounded-xl px-3 text-xs font-semibold">
              <Plus className="h-4 w-4" />
            </button>
          </div>
        </form>
        <div className="space-y-2.5">
          {vision.milestones.map((m) => (
            <div key={m.id} className="glass-subtle rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() =>
                    updateVision({
                      milestones: vision.milestones.map((x) =>
                        x.id === m.id ? { ...x, done: !x.done, progress: !x.done ? 100 : x.progress } : x
                      ),
                    })
                  }
                  className="flex items-center gap-2 text-left min-w-0"
                >
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${m.done ? 'border-transparent bg-emerald-500 text-white' : 'border-slate-400/40'}`}>
                    {m.done && <Check className="h-3 w-3" />}
                  </span>
                  <span className={`truncate text-sm font-medium ${m.done ? 'line-through text-muted' : 'text-primary'}`}>
                    {m.title}
                  </span>
                  <span className="text-[10px] text-muted">({m.horizon} · {m.area})</span>
                </button>
                <button
                  onClick={() => updateVision({ milestones: vision.milestones.filter((x) => x.id !== m.id) })}
                  className="text-muted hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={m.progress}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateVision({
                      milestones: vision.milestones.map((x) =>
                        x.id === m.id ? { ...x, progress: val, done: val === 100 } : x
                      ),
                    });
                  }}
                  className="flex-1 accent-sky-400 cursor-pointer"
                />
                <span className="font-mono-clock text-xs font-semibold text-primary w-10 text-right">{m.progress}%</span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Letters to Future Self */}
      <GlassCard className="space-y-3">
        <div className="flex items-center gap-2">
          <MailOpen className="h-4 w-4" style={{ color: 'var(--accent)' }} />
          <h3 className="font-display text-base font-semibold text-primary">Letters to Future Self</h3>
        </div>
        <form onSubmit={addLetter} className="space-y-2.5">
          <div className="grid gap-2.5 sm:grid-cols-3">
            <input value={lTitle} onChange={(e) => setLTitle(e.target.value)} placeholder="Letter title *" className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2" required />
            <input type="date" value={lOpenDate} onChange={(e) => setLOpenDate(e.target.value)} className="glass-input rounded-xl px-2.5 py-2 text-sm" />
          </div>
          <textarea rows={3} value={lContent} onChange={(e) => setLContent(e.target.value)} placeholder="Write a message to your future self..." className="glass-input w-full resize-none rounded-xl p-3 text-sm" required />
          <button type="submit" className="btn-accent rounded-xl px-4 py-2 text-xs font-semibold">
            Save Letter
          </button>
        </form>
        <div className="space-y-2.5 pt-2">
          {vision.letters.map((l) => (
            <div key={l.id} className="glass-subtle rounded-xl p-3 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-sm text-primary">{l.title}</h4>
                  <p className="text-[11px] text-muted">Written {l.writtenDate} · Open {l.openDate}</p>
                </div>
                <button
                  onClick={() => updateVision({ letters: vision.letters.filter((x) => x.id !== l.id) })}
                  className="text-muted hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs leading-relaxed text-secondary whitespace-pre-wrap">{l.content}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
