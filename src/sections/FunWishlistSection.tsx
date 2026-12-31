import React, { useState } from 'react';
import { BookOpen, Film, Plane, Plus, Star, Trash2 } from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { formatINR, uid } from '../lib/ist';
import type { BookHobbyItem, BucketTravelItem, WatchItem } from '../types/lifeos';
import { GlassCard, SectionHeader } from '../components/ui/GlassCard';
import { ProgressBar } from '../components/ui/ProgressBar';

type FunTab = 'bucket' | 'watch' | 'books';

export const FunWishlistSection: React.FC = () => {
  const { state, updateState, notify } = useLifeOS();
  const [tab, setTab] = useState<FunTab>('bucket');

  // Bucket / Travel
  const [bTitle, setBTitle] = useState('');
  const [bKind, setBKind] = useState<BucketTravelItem['kind']>('Travel');
  const [bLoc, setBLoc] = useState('');
  const [bBudget, setBBudget] = useState('');
  const [bYear, setBYear] = useState('2027');

  const addBucket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      fun: {
        ...prev.fun,
        bucketList: [
          {
            id: uid('buc'),
            title: bTitle.trim(),
            kind: bKind,
            location: bLoc.trim(),
            estimatedBudgetInr: bBudget ? Number(bBudget) : undefined,
            targetYear: bYear,
            status: 'Dreaming',
            notes: '',
          },
          ...prev.fun.bucketList,
        ],
      },
    }));
    setBTitle('');
    setBLoc('');
    setBBudget('');
    notify('Added to bucket list');
  };

  // Watchlist
  const [wTitle, setWTitle] = useState('');
  const [wKind, setWKind] = useState<WatchItem['kind']>('Movie');
  const [wGenre, setWGenre] = useState('');
  const [wNotes, setWNotes] = useState('');

  const addWatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      fun: {
        ...prev.fun,
        watchlist: [
          { id: uid('wtc'), title: wTitle.trim(), kind: wKind, genre: wGenre.trim() || 'General', status: 'To Watch', notes: wNotes.trim() },
          ...prev.fun.watchlist,
        ],
      },
    }));
    setWTitle('');
    setWGenre('');
    setWNotes('');
    notify('Added to watchlist');
  };

  // Books & Hobbies
  const [bhTitle, setBhTitle] = useState('');
  const [bhKind, setBhKind] = useState<BookHobbyItem['kind']>('Book');
  const [bhAuthor, setBhAuthor] = useState('');

  const addBookHobby = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bhTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      fun: {
        ...prev.fun,
        booksAndHobbies: [
          { id: uid('bkh'), title: bhTitle.trim(), kind: bhKind, authorOrFocus: bhAuthor.trim(), progress: 0, status: 'Planned', notes: '' },
          ...prev.fun.booksAndHobbies,
        ],
      },
    }));
    setBhTitle('');
    setBhAuthor('');
    notify(`${bhKind} added`);
  };

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Bucket List"
        subtitle="Bucket list, travel plans, watchlist, books & hobbies"
      />

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'bucket', label: 'Bucket List & Travel', icon: Plane },
            { id: 'watch', label: 'Watchlist (Movies / TV)', icon: Film },
            { id: 'books', label: 'Books & Hobbies', icon: BookOpen },
          ] as const
        ).map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
              tab === id ? 'btn-accent' : 'glass-subtle text-secondary hover:text-primary'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* BUCKET LIST & TRAVEL */}
      {tab === 'bucket' && (
        <div className="space-y-4">
          <GlassCard>
            <form onSubmit={addBucket} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
              <input value={bTitle} onChange={(e) => setBTitle(e.target.value)} placeholder="Dream experience / destination *" className="glass-input rounded-xl px-3 py-2 text-sm lg:col-span-2" required />
              <select value={bKind} onChange={(e) => setBKind(e.target.value as BucketTravelItem['kind'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>Travel</option>
                <option>Bucket List</option>
              </select>
              <input value={bLoc} onChange={(e) => setBLoc(e.target.value)} placeholder="Location" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input type="number" value={bBudget} onChange={(e) => setBBudget(e.target.value)} placeholder="Est. ₹" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <div className="flex gap-2">
                <input value={bYear} onChange={(e) => setBYear(e.target.value)} placeholder="Year" className="glass-input w-20 rounded-xl px-2 py-2 text-sm" />
                <button type="submit" className="btn-accent flex-1 rounded-xl text-sm font-semibold">
                  <Plus className="mx-auto h-4 w-4" />
                </button>
              </div>
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.fun.bucketList.map((item) => (
              <GlassCard key={item.id} className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                      {item.kind} {item.targetYear ? `· ${item.targetYear}` : ''}
                    </span>
                    <h4 className="mt-1 font-display text-base font-bold text-primary">{item.title}</h4>
                    <p className="text-xs text-muted">
                      {item.location || 'Anywhere'}
                      {item.estimatedBudgetInr ? ` · Est. ${formatINR(item.estimatedBudgetInr)}` : ''}
                    </p>
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        fun: { ...prev.fun, bucketList: prev.fun.bucketList.filter((x) => x.id !== item.id) },
                      }))
                    }
                    className="rounded p-1 text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <select
                  value={item.status}
                  onChange={(e) =>
                    updateState((prev) => ({
                      ...prev,
                      fun: {
                        ...prev.fun,
                        bucketList: prev.fun.bucketList.map((x) =>
                          x.id === item.id ? { ...x, status: e.target.value as BucketTravelItem['status'] } : x
                        ),
                      },
                    }))
                  }
                  className="glass-input rounded-lg px-2.5 py-1 text-xs"
                >
                  <option>Dreaming</option>
                  <option>Planned</option>
                  <option>Completed</option>
                </select>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* WATCHLIST */}
      {tab === 'watch' && (
        <div className="space-y-4">
          <GlassCard>
            <form onSubmit={addWatch} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              <input value={wTitle} onChange={(e) => setWTitle(e.target.value)} placeholder="Movie / Series title *" className="glass-input rounded-xl px-3 py-2 text-sm lg:col-span-2" required />
              <select value={wKind} onChange={(e) => setWKind(e.target.value as WatchItem['kind'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>Movie</option>
                <option>TV Series</option>
                <option>Anime</option>
                <option>Documentary</option>
              </select>
              <input value={wGenre} onChange={(e) => setWGenre(e.target.value)} placeholder="Genre" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold">Add Title</button>
              <input value={wNotes} onChange={(e) => setWNotes(e.target.value)} placeholder="Notes / recommended by..." className="glass-input rounded-xl px-3 py-2 text-xs sm:col-span-2 lg:col-span-5" />
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.fun.watchlist.map((w) => (
              <GlassCard key={w.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-base font-bold text-primary">{w.title}</h4>
                    <p className="text-xs text-muted">{w.kind} · {w.genre}</p>
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        fun: { ...prev.fun, watchlist: prev.fun.watchlist.filter((x) => x.id !== w.id) },
                      }))
                    }
                    className="rounded p-1 text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                {w.notes && <p className="text-xs text-secondary">{w.notes}</p>}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={w.status}
                    onChange={(e) =>
                      updateState((prev) => ({
                        ...prev,
                        fun: {
                          ...prev.fun,
                          watchlist: prev.fun.watchlist.map((x) =>
                            x.id === w.id ? { ...x, status: e.target.value as WatchItem['status'] } : x
                          ),
                        },
                      }))
                    }
                    className="glass-input rounded-lg px-2 py-1 text-xs"
                  >
                    <option>To Watch</option>
                    <option>Watching</option>
                    <option>Completed</option>
                  </select>
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((r) => (
                      <button
                        key={r}
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            fun: {
                              ...prev.fun,
                              watchlist: prev.fun.watchlist.map((x) =>
                                x.id === w.id ? { ...x, rating: r } : x
                              ),
                            },
                          }))
                        }
                        aria-label={`Rate ${r} stars`}
                      >
                        <Star
                          className={`h-4 w-4 ${
                            (w.rating || 0) >= r ? 'fill-amber-400 text-amber-400' : 'text-slate-500/50'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* BOOKS & HOBBIES */}
      {tab === 'books' && (
        <div className="space-y-4">
          <GlassCard>
            <form onSubmit={addBookHobby} className="grid gap-2.5 sm:grid-cols-4">
              <input value={bhTitle} onChange={(e) => setBhTitle(e.target.value)} placeholder="Book or Hobby title *" className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2" required />
              <select value={bhKind} onChange={(e) => setBhKind(e.target.value as BookHobbyItem['kind'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>Book</option>
                <option>Hobby</option>
              </select>
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold">Add</button>
              <input value={bhAuthor} onChange={(e) => setBhAuthor(e.target.value)} placeholder="Author or focus area..." className="glass-input rounded-xl px-3 py-2 text-xs sm:col-span-4" />
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.fun.booksAndHobbies.map((b) => (
              <GlassCard key={b.id} className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="rounded-full px-2 py-0.5 text-[10px] font-semibold" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                      {b.kind} · {b.status}
                    </span>
                    <h4 className="mt-1 font-semibold text-primary">{b.title}</h4>
                    {b.authorOrFocus && <p className="text-xs text-muted">{b.authorOrFocus}</p>}
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        fun: { ...prev.fun, booksAndHobbies: prev.fun.booksAndHobbies.filter((x) => x.id !== b.id) },
                      }))
                    }
                    className="rounded p-1 text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs text-muted">
                  <span>Progress</span>
                  <span className="font-semibold text-primary">{b.progress}%</span>
                </div>
                <ProgressBar value={b.progress} />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={b.progress}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    updateState((prev) => ({
                      ...prev,
                      fun: {
                        ...prev.fun,
                        booksAndHobbies: prev.fun.booksAndHobbies.map((x) =>
                          x.id === b.id
                            ? {
                                ...x,
                                progress: val,
                                status: val === 100 ? 'Completed' : val > 0 ? 'Active' : 'Planned',
                              }
                            : x
                        ),
                      },
                    }));
                  }}
                  className="w-full accent-teal-400 cursor-pointer"
                />
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
