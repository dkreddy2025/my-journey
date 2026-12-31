import React, { useState } from 'react';
import {
  Cake,
  Check,
  Phone,
  Plus,
  ShoppingBasket,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { daysUntilNextOccurrence, uid } from '../lib/ist';
import type { ChoreItem, MealPlanDay } from '../types/lifeos';
import { GlassCard, SectionHeader } from '../components/ui/GlassCard';

type LifeTab = 'dates' | 'contacts' | 'meals' | 'chores';

export const LifePeopleSection: React.FC = () => {
  const { state, updateState, ist, notify } = useLifeOS();
  const [tab, setTab] = useState<LifeTab>('dates');

  // Important Dates form
  const [person, setPerson] = useState('');
  const [occasion, setOccasion] = useState('Birthday');
  const [impDate, setImpDate] = useState('');
  const [relation, setRelation] = useState('');
  const [impNotes, setImpNotes] = useState('');

  const addImportantDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!person.trim() || !impDate) return;
    updateState((prev) => ({
      ...prev,
      life: {
        ...prev.life,
        importantDates: [
          ...prev.life.importantDates,
          { id: uid('imp'), person: person.trim(), occasion, date: impDate, relation: relation.trim(), notes: impNotes.trim() },
        ],
      },
    }));
    setPerson('');
    setImpDate('');
    setRelation('');
    setImpNotes('');
    notify('Important date saved');
  };

  // Contacts form
  const [cName, setCName] = useState('');
  const [cRel, setCRel] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [cCity, setCCity] = useState('');
  const [cNotes, setCNotes] = useState('');

  const addContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cName.trim() || !cPhone.trim()) return;
    updateState((prev) => ({
      ...prev,
      life: {
        ...prev.life,
        contacts: [
          ...prev.life.contacts,
          { id: uid('cnt'), name: cName.trim(), relation: cRel.trim() || 'Contact', phone: cPhone.trim(), city: cCity.trim(), notes: cNotes.trim() },
        ],
      },
    }));
    setCName('');
    setCRel('');
    setCPhone('');
    setCCity('');
    setCNotes('');
    notify('Contact added');
  };

  // Grocery form
  const [gName, setGName] = useState('');
  const [gQty, setGQty] = useState('');
  const [gCat, setGCat] = useState('Essentials');

  const addGrocery = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gName.trim()) return;
    updateState((prev) => ({
      ...prev,
      life: {
        ...prev.life,
        groceries: [
          ...prev.life.groceries,
          { id: uid('gro'), name: gName.trim(), quantity: gQty.trim() || '1', category: gCat, checked: false },
        ],
      },
    }));
    setGName('');
    setGQty('');
  };

  const updateMeal = (dayName: string, field: keyof Omit<MealPlanDay, 'day'>, value: string) => {
    updateState((prev) => ({
      ...prev,
      life: {
        ...prev.life,
        mealPlan: prev.life.mealPlan.map((m) => (m.day === dayName ? { ...m, [field]: value } : m)),
      },
    }));
  };

  // Chores form
  const [chTitle, setChTitle] = useState('');
  const [chFreq, setChFreq] = useState<ChoreItem['frequency']>('Weekly');
  const [chDay, setChDay] = useState('Sunday');

  const addChore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chTitle.trim()) return;
    updateState((prev) => ({
      ...prev,
      life: {
        ...prev.life,
        chores: [
          ...prev.life.chores,
          { id: uid('chr'), title: chTitle.trim(), frequency: chFreq, dayHint: chDay.trim() || 'Anytime', done: false },
        ],
      },
    }));
    setChTitle('');
    notify('Chore added');
  };

  const sortedDates = [...state.life.importantDates].sort(
    (a, b) => daysUntilNextOccurrence(a.date, ist.dateKey) - daysUntilNextOccurrence(b.date, ist.dateKey)
  );

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Friends & Family"
        subtitle="Birthdays, contacts, meal planner, groceries & household chores"
      />

      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'dates', label: 'Birthdays & Dates', icon: Cake },
            { id: 'contacts', label: 'Quick Contacts', icon: Phone },
            { id: 'meals', label: 'Meals & Groceries', icon: UtensilsCrossed },
            { id: 'chores', label: 'Chores & Cleaning', icon: Sparkles },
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

      {/* BIRTHDAYS & IMPORTANT DATES */}
      {tab === 'dates' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Birthday / Important Date
            </h3>
            <form onSubmit={addImportantDate} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              <input value={person} onChange={(e) => setPerson(e.target.value)} placeholder="Person *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>Birthday</option>
                <option>Anniversary</option>
                <option>Festival</option>
                <option>Milestone</option>
                <option>Reminder</option>
              </select>
              <input type="date" value={impDate} onChange={(e) => setImpDate(e.target.value)} className="glass-input rounded-xl px-2.5 py-2 text-sm" required />
              <input value={relation} onChange={(e) => setRelation(e.target.value)} placeholder="Relation (Amma, Friend...)" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold">Save Date</button>
              <input value={impNotes} onChange={(e) => setImpNotes(e.target.value)} placeholder="Gift ideas or notes..." className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2 lg:col-span-5" />
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {sortedDates.map((d) => {
              const daysLeft = daysUntilNextOccurrence(d.date, ist.dateKey);
              const urgent = daysLeft <= 14;
              return (
                <GlassCard key={d.id} className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-display text-base font-bold text-primary">{d.person}</h4>
                      <span className="rounded-full bg-pink-500/20 px-2 py-0.5 text-[10px] font-semibold text-pink-300">
                        {d.occasion}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          urgent ? 'bg-amber-500/25 text-amber-300' : 'bg-slate-500/20 text-muted'
                        }`}
                      >
                        {daysLeft === 0 ? 'Today!' : `In ${daysLeft}d`}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted">
                      {d.date} {d.relation ? `· ${d.relation}` : ''}
                    </p>
                    {d.notes && <p className="mt-1 text-xs text-secondary">{d.notes}</p>}
                  </div>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        life: {
                          ...prev.life,
                          importantDates: prev.life.importantDates.filter((x) => x.id !== d.id),
                        },
                      }))
                    }
                    className="rounded p-1 text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* CONTACTS */}
      {tab === 'contacts' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Quick Contact
            </h3>
            <form onSubmit={addContact} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              <input value={cName} onChange={(e) => setCName(e.target.value)} placeholder="Name *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <input value={cRel} onChange={(e) => setCRel(e.target.value)} placeholder="Role / Relation" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <input value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="Phone *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <input value={cCity} onChange={(e) => setCCity(e.target.value)} placeholder="City" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold">Add Contact</button>
              <input value={cNotes} onChange={(e) => setCNotes(e.target.value)} placeholder="Notes (clinic timings, referral info...)" className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2 lg:col-span-5" />
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.life.contacts.map((c) => (
              <GlassCard key={c.id} className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-primary">{c.name}</h4>
                  <p className="text-xs text-muted">{c.relation}{c.city ? ` · ${c.city}` : ''}</p>
                  <p className="font-mono-clock mt-1 text-sm text-secondary">{c.phone}</p>
                  {c.notes && <p className="mt-1 text-xs text-muted">{c.notes}</p>}
                </div>
                <button
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      life: { ...prev.life, contacts: prev.life.contacts.filter((x) => x.id !== c.id) },
                    }))
                  }
                  className="rounded p-1 text-muted hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </GlassCard>
            ))}
          </div>
        </div>
      )}

      {/* MEALS & GROCERIES */}
      {tab === 'meals' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <GlassCard className="lg:col-span-7 overflow-x-auto">
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Weekly Meal Planner
            </h3>
            <div className="space-y-2.5 min-w-[500px]">
              {state.life.mealPlan.map((m) => (
                <div key={m.day} className="glass-subtle grid grid-cols-12 items-center gap-2 rounded-xl p-2">
                  <span className="col-span-2 text-xs font-bold text-primary">{m.day.slice(0, 3)}</span>
                  <input
                    value={m.breakfast}
                    onChange={(e) => updateMeal(m.day, 'breakfast', e.target.value)}
                    placeholder="Breakfast"
                    className="glass-input col-span-3 rounded-lg px-2 py-1 text-xs"
                  />
                  <input
                    value={m.lunch}
                    onChange={(e) => updateMeal(m.day, 'lunch', e.target.value)}
                    placeholder="Lunch"
                    className="glass-input col-span-4 rounded-lg px-2 py-1 text-xs"
                  />
                  <input
                    value={m.dinner}
                    onChange={(e) => updateMeal(m.day, 'dinner', e.target.value)}
                    placeholder="Dinner"
                    className="glass-input col-span-3 rounded-lg px-2 py-1 text-xs"
                  />
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBasket className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <h3 className="font-display text-base font-semibold text-primary">Grocery List</h3>
              </div>
              <button
                onClick={() =>
                  updateState((prev) => ({
                    ...prev,
                    life: { ...prev.life, groceries: prev.life.groceries.filter((g) => !g.checked) },
                  }))
                }
                className="text-[11px] text-muted hover:text-rose-400"
              >
                Clear checked
              </button>
            </div>
            <form onSubmit={addGrocery} className="flex flex-wrap gap-2">
              <input value={gName} onChange={(e) => setGName(e.target.value)} placeholder="Item *" className="glass-input flex-1 min-w-[120px] rounded-xl px-3 py-2 text-xs" required />
              <input value={gQty} onChange={(e) => setGQty(e.target.value)} placeholder="Qty" className="glass-input w-20 rounded-xl px-2 py-2 text-xs" />
              <select value={gCat} onChange={(e) => setGCat(e.target.value)} className="glass-input rounded-xl px-2 py-2 text-xs">
                <option>Essentials</option>
                <option>Dairy</option>
                <option>Fruits</option>
                <option>Veggies</option>
                <option>Protein</option>
                <option>Pantry</option>
              </select>
              <button type="submit" className="btn-accent rounded-xl px-3 py-2 text-xs font-semibold">
                <Plus className="h-4 w-4" />
              </button>
            </form>
            <div className="max-h-72 space-y-1.5 overflow-y-auto pr-1">
              {state.life.groceries.map((g) => (
                <div key={g.id} className="glass-subtle flex items-center justify-between gap-2 rounded-xl px-3 py-2">
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        life: {
                          ...prev.life,
                          groceries: prev.life.groceries.map((x) =>
                            x.id === g.id ? { ...x, checked: !x.checked } : x
                          ),
                        },
                      }))
                    }
                    className="flex items-center gap-2.5 text-left min-w-0"
                  >
                    <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${g.checked ? 'border-transparent bg-emerald-500 text-white' : 'border-slate-400/40'}`}>
                      {g.checked && <Check className="h-3 w-3" />}
                    </span>
                    <span className={`truncate text-xs ${g.checked ? 'line-through text-muted' : 'text-primary'}`}>
                      {g.name} <span className="text-muted">({g.quantity})</span>
                    </span>
                  </button>
                  <button
                    onClick={() =>
                      updateState((prev) => ({
                        ...prev,
                        life: { ...prev.life, groceries: prev.life.groceries.filter((x) => x.id !== g.id) },
                      }))
                    }
                    className="text-muted hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* HOUSEHOLD CHORES */}
      {tab === 'chores' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Chore / Cleaning Task
            </h3>
            <form onSubmit={addChore} className="grid gap-2.5 sm:grid-cols-4">
              <input value={chTitle} onChange={(e) => setChTitle(e.target.value)} placeholder="Chore title *" className="glass-input rounded-xl px-3 py-2 text-sm sm:col-span-2" required />
              <select value={chFreq} onChange={(e) => setChFreq(e.target.value as ChoreItem['frequency'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>Daily</option>
                <option>Weekly</option>
                <option>Bi-weekly</option>
                <option>Monthly</option>
              </select>
              <div className="flex gap-2">
                <input value={chDay} onChange={(e) => setChDay(e.target.value)} placeholder="When" className="glass-input flex-1 rounded-xl px-2.5 py-2 text-sm" />
                <button type="submit" className="btn-accent rounded-xl px-3 text-sm font-semibold">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.life.chores.map((ch) => (
              <GlassCard key={ch.id} className="flex items-center justify-between gap-3">
                <button
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      life: {
                        ...prev.life,
                        chores: prev.life.chores.map((x) =>
                          x.id === ch.id ? { ...x, done: !x.done, lastDoneDate: ist.dateKey } : x
                        ),
                      },
                    }))
                  }
                  className="flex min-w-0 items-center gap-3 text-left"
                >
                  <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${ch.done ? 'border-transparent bg-emerald-500 text-white' : 'border-slate-400/40'}`}>
                    {ch.done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <div className="min-w-0">
                    <p className={`truncate text-sm font-medium ${ch.done ? 'line-through text-muted' : 'text-primary'}`}>
                      {ch.title}
                    </p>
                    <p className="text-[11px] text-muted">{ch.frequency} · {ch.dayHint}</p>
                  </div>
                </button>
                <button
                  onClick={() =>
                    updateState((prev) => ({
                      ...prev,
                      life: { ...prev.life, chores: prev.life.chores.filter((x) => x.id !== ch.id) },
                    }))
                  }
                  className="text-muted hover:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </GlassCard>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
