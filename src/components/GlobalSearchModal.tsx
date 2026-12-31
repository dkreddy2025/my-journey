import React, { useMemo, useState } from 'react';
import { Search, ArrowRight, X } from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import type { NavSectionId } from '../types/lifeos';

interface SearchResult {
  id: string;
  section: NavSectionId;
  sectionLabel: string;
  title: string;
  snippet: string;
  diaryDate?: string;
}

export const GlobalSearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, state, setActiveSection, jumpToDiaryDate } = useLifeOS();
  const [query, setQuery] = useState('');

  const results = useMemo<SearchResult[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const hits: SearchResult[] = [];

    for (const t of state.today.todos) {
      if (t.text.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) {
        hits.push({ id: t.id, section: 'today', sectionLabel: 'Today · Todo', title: t.text, snippet: `${t.category} · ${t.done ? 'Done' : 'Open'}` });
      }
    }
    for (const j of state.work.jobs) {
      if (`${j.company} ${j.role} ${j.notes}`.toLowerCase().includes(q)) {
        hits.push({ id: j.id, section: 'work', sectionLabel: 'Work · Job', title: `${j.company} — ${j.role}`, snippet: `${j.stage} · ${j.ctc}` });
      }
    }
    for (const p of state.work.dsa) {
      if (`${p.name} ${p.topic} ${p.platform} ${p.notes}`.toLowerCase().includes(q)) {
        hits.push({ id: p.id, section: 'work', sectionLabel: 'Work · DSA', title: p.name, snippet: `${p.platform} · ${p.difficulty}` });
      }
    }
    for (const pr of state.work.projects) {
      if (`${pr.name} ${pr.description} ${pr.techStack}`.toLowerCase().includes(q)) {
        hits.push({ id: pr.id, section: 'work', sectionLabel: 'Work · Project', title: pr.name, snippet: pr.status });
      }
    }
    for (const tx of state.money.transactions) {
      if (`${tx.description} ${tx.category}`.toLowerCase().includes(q)) {
        hits.push({ id: tx.id, section: 'money', sectionLabel: 'Money (₹)', title: tx.description, snippet: `${tx.type === 'income' ? '+' : '-'}₹${tx.amount.toLocaleString('en-IN')} · ${tx.date}` });
      }
    }
    for (const p of state.life.contacts) {
      if (`${p.name} ${p.relation} ${p.notes}`.toLowerCase().includes(q)) {
        hits.push({ id: p.id, section: 'life', sectionLabel: 'Life · Contact', title: p.name, snippet: `${p.relation} · ${p.phone}` });
      }
    }
    for (const b of state.life.importantDates) {
      if (`${b.person} ${b.occasion} ${b.notes}`.toLowerCase().includes(q)) {
        hits.push({ id: b.id, section: 'life', sectionLabel: 'Life · Date', title: `${b.person} — ${b.occasion}`, snippet: b.date });
      }
    }
    for (const b of state.fun.bucketList) {
      if (`${b.title} ${b.location || ''} ${b.notes}`.toLowerCase().includes(q)) {
        hits.push({ id: b.id, section: 'fun', sectionLabel: 'Fun · Bucket List', title: b.title, snippet: `${b.kind} · ${b.status}` });
      }
    }
    for (const w of state.fun.watchlist) {
      if (`${w.title} ${w.genre} ${w.notes}`.toLowerCase().includes(q)) {
        hits.push({ id: w.id, section: 'fun', sectionLabel: 'Fun · Watchlist', title: w.title, snippet: `${w.kind} · ${w.status}` });
      }
    }
    for (const c of state.calendar.challenges) {
      if (`${c.title} ${c.category} ${c.reward}`.toLowerCase().includes(q)) {
        hits.push({ id: c.id, section: 'calendar', sectionLabel: 'Calendar · Challenge', title: c.title, snippet: `${c.completedDates.length}/${c.totalDays} days` });
      }
    }
    for (const e of state.identity.entries) {
      if (`${e.title} ${e.content}`.toLowerCase().includes(q)) {
        hits.push({ id: e.id, section: 'identity', sectionLabel: 'Identity & Reflection', title: e.title, snippet: e.content.slice(0, 90) });
      }
    }
    for (const d of state.diary.entries) {
      if (`${d.title} ${d.content} ${d.mood}`.toLowerCase().includes(q)) {
        hits.push({ id: d.id, section: 'diary', sectionLabel: 'Personal Diary', title: d.title, snippet: `${d.date} · ${d.mood}`, diaryDate: d.date });
      }
    }
    return hits.slice(0, 25);
  }, [query, state]);

  if (!searchOpen) return null;

  const openHit = (hit: SearchResult) => {
    if (hit.diaryDate) jumpToDiaryDate(hit.diaryDate);
    else setActiveSection(hit.section);
    setSearchOpen(false);
    setQuery('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 pt-20 backdrop-blur-sm"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="glass-strong w-full max-w-xl rounded-2xl p-4 shadow-2xl section-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-400/20 pb-3">
          <Search className="h-4 w-4 text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks, diary, DSA, jobs, contacts, ₹ transactions, identity..."
            className="w-full bg-transparent text-sm text-primary outline-none placeholder:text-muted"
          />
          <button
            onClick={() => setSearchOpen(false)}
            className="rounded-lg p-1 text-muted hover:text-primary"
            aria-label="Close search"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 max-h-80 overflow-y-auto space-y-1.5">
          {!query.trim() && (
            <p className="py-6 text-center text-xs text-muted">
              Start typing to search across all 9 sections of your Life OS.
            </p>
          )}
          {query.trim() && results.length === 0 && (
            <p className="py-6 text-center text-xs text-muted">
              No matches found for “{query}”.
            </p>
          )}
          {results.map((hit) => (
            <button
              key={`${hit.section}-${hit.id}`}
              onClick={() => openHit(hit)}
              className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-white/10 transition"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                  >
                    {hit.sectionLabel}
                  </span>
                  <span className="truncate text-sm font-medium text-primary">{hit.title}</span>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">{hit.snippet}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
