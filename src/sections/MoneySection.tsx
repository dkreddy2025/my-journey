import React, { useMemo, useState } from 'react';
import {
  Check,
  CreditCard,
  PiggyBank,
  Plus,
  Receipt,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../data/constants';
import { formatINR, uid } from '../lib/ist';
import type { BillSubscription, Transaction } from '../types/lifeos';
import { GlassCard, SectionHeader } from '../components/ui/GlassCard';
import { ProgressBar } from '../components/ui/ProgressBar';

type MoneyTab = 'ledger' | 'budget' | 'bills' | 'goals';

export const MoneySection: React.FC = () => {
  const { state, updateState, ist, notify } = useLifeOS();
  const [tab, setTab] = useState<MoneyTab>('ledger');
  const [monthFilter, setMonthFilter] = useState(ist.monthKey);

  // Totals for selected month
  const monthTxns = useMemo(
    () =>
      state.money.transactions
        .filter((t) => t.date.startsWith(monthFilter))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [monthFilter, state.money.transactions]
  );

  const totals = useMemo(() => {
    const income = monthTxns.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = monthTxns.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    const net = income - expense;
    const rate = income > 0 ? (net / income) * 100 : 0;
    return { income, expense, net, rate };
  }, [monthTxns]);

  const spentByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of monthTxns) {
      if (t.type === 'expense') map[t.category] = (map[t.category] || 0) + t.amount;
    }
    return map;
  }, [monthTxns]);

  // Add transaction form
  const [txType, setTxType] = useState<'expense' | 'income'>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txCategory, setTxCategory] = useState(EXPENSE_CATEGORIES[0]);
  const [txDesc, setTxDesc] = useState('');
  const [txDate, setTxDate] = useState(ist.dateKey);
  const [txMode, setTxMode] = useState<Transaction['paymentMode']>('UPI');

  const addTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(txAmount);
    if (!amt || amt <= 0 || !txDesc.trim()) return;
    updateState((prev) => ({
      ...prev,
      money: {
        ...prev.money,
        transactions: [
          {
            id: uid('txn'),
            type: txType,
            amount: amt,
            category: txCategory,
            description: txDesc.trim(),
            date: txDate,
            paymentMode: txMode,
          },
          ...prev.money.transactions,
        ],
      },
    }));
    setTxAmount('');
    setTxDesc('');
    notify(`${txType === 'income' ? 'Income' : 'Expense'} logged (${formatINR(amt)})`);
  };

  // Budget form
  const [budCat, setBudCat] = useState('Shopping');
  const [budLimit, setBudLimit] = useState('');

  const addBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const limit = Number(budLimit);
    if (!budCat.trim() || !limit || limit <= 0) return;
    updateState((prev) => {
      const exists = prev.money.budgets.find((b) => b.category === budCat.trim());
      return {
        ...prev,
        money: {
          ...prev.money,
          budgets: exists
            ? prev.money.budgets.map((b) =>
                b.category === budCat.trim() ? { ...b, monthlyLimit: limit } : b
              )
            : [...prev.money.budgets, { id: uid('bud'), category: budCat.trim(), monthlyLimit: limit }],
        },
      };
    });
    setBudLimit('');
    notify('Budget updated');
  };

  // Bill form
  const [billName, setBillName] = useState('');
  const [billAmount, setBillAmount] = useState('');
  const [billCycle, setBillCycle] = useState<BillSubscription['cycle']>('Monthly');
  const [billDueDay, setBillDueDay] = useState('15');
  const [billCat, setBillCat] = useState('Subscriptions');

  const addBill = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(billAmount);
    if (!billName.trim() || !amt || amt <= 0) return;
    updateState((prev) => ({
      ...prev,
      money: {
        ...prev.money,
        bills: [
          ...prev.money.bills,
          {
            id: uid('bill'),
            name: billName.trim(),
            amount: amt,
            cycle: billCycle,
            dueDay: Math.max(1, Math.min(31, Number(billDueDay) || 1)),
            category: billCat,
            paidMonths: [],
            autopay: false,
          },
        ],
      },
    }));
    setBillName('');
    setBillAmount('');
    notify('Bill added');
  };

  // Goal form
  const [goalTitle, setGoalTitle] = useState('');
  const [goalTarget, setGoalTarget] = useState('');
  const [goalCurrent, setGoalCurrent] = useState('');
  const [goalKind, setGoalKind] = useState<'savings' | 'wishlist'>('savings');
  const [goalDate, setGoalDate] = useState('');

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const target = Number(goalTarget);
    if (!goalTitle.trim() || !target || target <= 0) return;
    updateState((prev) => ({
      ...prev,
      money: {
        ...prev.money,
        goals: [
          ...prev.money.goals,
          {
            id: uid('gol'),
            title: goalTitle.trim(),
            targetAmount: target,
            currentAmount: Number(goalCurrent) || 0,
            targetDate: goalDate || undefined,
            kind: goalKind,
            priority: 'medium',
            notes: '',
          },
        ],
      },
    }));
    setGoalTitle('');
    setGoalTarget('');
    setGoalCurrent('');
    setGoalDate('');
    notify('Goal added');
  };

  return (
    <div className="space-y-5 section-enter">
      <SectionHeader
        title="Money (₹)"
        subtitle="All currency tracked strictly in Indian Rupees (₹ INR)"
        right={
          <input
            type="month"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="glass-input rounded-xl px-3 py-2 text-xs font-medium"
          />
        }
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <GlassCard className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <TrendingUp className="h-3.5 w-3.5 text-emerald-400" /> Income ({monthFilter})
          </div>
          <p className="font-mono-clock text-lg sm:text-2xl font-bold text-emerald-400">
            {formatINR(totals.income)}
          </p>
        </GlassCard>
        <GlassCard className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <TrendingDown className="h-3.5 w-3.5 text-rose-400" /> Expenses ({monthFilter})
          </div>
          <p className="font-mono-clock text-lg sm:text-2xl font-bold text-rose-400">
            {formatINR(totals.expense)}
          </p>
        </GlassCard>
        <GlassCard className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <Wallet className="h-3.5 w-3.5 text-sky-400" /> Net Balance
          </div>
          <p className={`font-mono-clock text-lg sm:text-2xl font-bold ${totals.net >= 0 ? 'text-primary' : 'text-rose-400'}`}>
            {formatINR(totals.net)}
          </p>
        </GlassCard>
        <GlassCard className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-muted">
            <PiggyBank className="h-3.5 w-3.5 text-amber-400" /> Savings Rate
          </div>
          <p className="font-mono-clock text-lg sm:text-2xl font-bold text-amber-400">
            {totals.rate.toFixed(1)}%
          </p>
        </GlassCard>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'ledger', label: 'Income & Expense Log', icon: Receipt },
            { id: 'budget', label: 'Monthly Budget Planner', icon: Wallet },
            { id: 'bills', label: 'Bills & Subscriptions', icon: CreditCard },
            { id: 'goals', label: 'Savings Goals & Wishlist', icon: PiggyBank },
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

      {/* LEDGER */}
      {tab === 'ledger' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Record Transaction (₹ INR)
            </h3>
            <form onSubmit={addTransaction} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
              <div className="grid grid-cols-2 rounded-xl bg-slate-500/15 p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => {
                    setTxType('expense');
                    setTxCategory(EXPENSE_CATEGORIES[0]);
                  }}
                  className={`rounded-lg py-1.5 ${txType === 'expense' ? 'bg-rose-500 text-white' : 'text-muted'}`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTxType('income');
                    setTxCategory(INCOME_CATEGORIES[0]);
                  }}
                  className={`rounded-lg py-1.5 ${txType === 'income' ? 'bg-emerald-500 text-white' : 'text-muted'}`}
                >
                  Income
                </button>
              </div>
              <input
                type="number"
                step="any"
                value={txAmount}
                onChange={(e) => setTxAmount(e.target.value)}
                placeholder="Amount (₹) *"
                className="glass-input rounded-xl px-3 py-2 text-sm"
                required
              />
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value)}
                className="glass-input rounded-xl px-2.5 py-2 text-sm"
              >
                {(txType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                value={txDesc}
                onChange={(e) => setTxDesc(e.target.value)}
                placeholder="Description *"
                className="glass-input rounded-xl px-3 py-2 text-sm"
                required
              />
              <select
                value={txMode}
                onChange={(e) => setTxMode(e.target.value as Transaction['paymentMode'])}
                className="glass-input rounded-xl px-2.5 py-2 text-sm"
              >
                <option>UPI</option>
                <option>Card</option>
                <option>Bank Transfer</option>
                <option>Cash</option>
              </select>
              <input
                type="date"
                value={txDate}
                onChange={(e) => setTxDate(e.target.value)}
                className="glass-input rounded-xl px-2.5 py-2 text-sm"
              />
              <button
                type="submit"
                className="btn-accent inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-semibold sm:col-span-2 lg:col-span-6"
              >
                <Plus className="h-4 w-4" /> Add {txType === 'income' ? 'Income' : 'Expense'}
              </button>
            </form>
          </GlassCard>

          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Transactions in {monthFilter} ({monthTxns.length})
            </h3>
            <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
              {monthTxns.length === 0 && (
                <p className="py-6 text-center text-xs text-muted">No transactions logged for {monthFilter}.</p>
              )}
              {monthTxns.map((t) => (
                <div
                  key={t.id}
                  className="glass-subtle flex items-center justify-between gap-3 rounded-xl px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-primary">{t.description}</p>
                    <p className="text-[11px] text-muted">
                      {t.category} · {t.paymentMode} · {t.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`font-mono-clock text-sm font-bold ${
                        t.type === 'income' ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}{formatINR(t.amount)}
                    </span>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          money: {
                            ...prev.money,
                            transactions: prev.money.transactions.filter((x) => x.id !== t.id),
                          },
                        }))
                      }
                      className="rounded-lg p-1 text-muted hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* BUDGET PLANNER */}
      {tab === 'budget' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Set Monthly Category Budget (₹)
            </h3>
            <form onSubmit={addBudget} className="flex flex-wrap gap-2.5">
              <select
                value={budCat}
                onChange={(e) => setBudCat(e.target.value)}
                className="glass-input flex-1 min-w-[160px] rounded-xl px-3 py-2 text-sm"
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="number"
                value={budLimit}
                onChange={(e) => setBudLimit(e.target.value)}
                placeholder="Monthly Limit (₹)"
                className="glass-input w-44 rounded-xl px-3 py-2 text-sm"
                required
              />
              <button type="submit" className="btn-accent rounded-xl px-4 py-2 text-sm font-semibold">
                Save Limit
              </button>
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.money.budgets.map((b) => {
              const spent = spentByCategory[b.category] || 0;
              const pct = b.monthlyLimit > 0 ? (spent / b.monthlyLimit) * 100 : 0;
              const over = spent > b.monthlyLimit;
              return (
                <GlassCard key={b.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-sm text-primary">{b.category}</span>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          money: {
                            ...prev.money,
                            budgets: prev.money.budgets.filter((x) => x.id !== b.id),
                          },
                        }))
                      }
                      className="rounded p-1 text-muted hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className={over ? 'text-rose-400 font-semibold' : 'text-secondary'}>
                      Spent {formatINR(spent)}
                    </span>
                    <span className="text-muted">of {formatINR(b.monthlyLimit)} ({Math.round(pct)}%)</span>
                  </div>
                  <ProgressBar
                    value={Math.min(100, pct)}
                    color={over ? '#f43f5e' : pct > 80 ? '#f59e0b' : 'var(--accent)'}
                  />
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* BILLS & SUBSCRIPTIONS */}
      {tab === 'bills' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Bill / Subscription
            </h3>
            <form onSubmit={addBill} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
              <input value={billName} onChange={(e) => setBillName(e.target.value)} placeholder="Bill name *" className="glass-input rounded-xl px-3 py-2 text-sm lg:col-span-2" required />
              <input type="number" value={billAmount} onChange={(e) => setBillAmount(e.target.value)} placeholder="Amount (₹) *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <select value={billCycle} onChange={(e) => setBillCycle(e.target.value as BillSubscription['cycle'])} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option>Monthly</option>
                <option>Quarterly</option>
                <option>Yearly</option>
                <option>One-time</option>
              </select>
              <input type="number" min={1} max={31} value={billDueDay} onChange={(e) => setBillDueDay(e.target.value)} placeholder="Due day" className="glass-input rounded-xl px-2.5 py-2 text-sm" />
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold">Add Bill</button>
              <select value={billCat} onChange={(e) => setBillCat(e.target.value)} className="glass-input rounded-xl px-2.5 py-2 text-xs">
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.money.bills.map((bill) => {
              const paid = bill.paidMonths.includes(monthFilter);
              return (
                <GlassCard key={bill.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          money: {
                            ...prev.money,
                            bills: prev.money.bills.map((b) =>
                              b.id === bill.id
                                ? {
                                    ...b,
                                    paidMonths: paid
                                      ? b.paidMonths.filter((m) => m !== monthFilter)
                                      : [...b.paidMonths, monthFilter],
                                  }
                                : b
                            ),
                          },
                        }))
                      }
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                        paid ? 'border-transparent bg-emerald-500 text-white' : 'border-slate-400/40'
                      }`}
                    >
                      {paid && <Check className="h-3.5 w-3.5" />}
                    </button>
                    <div className="min-w-0">
                      <p className={`truncate text-sm font-semibold ${paid ? 'line-through text-muted' : 'text-primary'}`}>
                        {bill.name}
                      </p>
                      <p className="text-[11px] text-muted">
                        {bill.cycle} · Due day {bill.dueDay} · {bill.category}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-clock text-sm font-bold text-primary">
                      {formatINR(bill.amount)}
                    </span>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          money: { ...prev.money, bills: prev.money.bills.filter((x) => x.id !== bill.id) },
                        }))
                      }
                      className="rounded p-1 text-muted hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}

      {/* SAVINGS GOALS & WISHLIST */}
      {tab === 'goals' && (
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display mb-3 text-base font-semibold text-primary">
              Add Savings Goal or Wishlist Item (₹)
            </h3>
            <form onSubmit={addGoal} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
              <input value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} placeholder="Goal / item title *" className="glass-input rounded-xl px-3 py-2 text-sm lg:col-span-2" required />
              <input type="number" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} placeholder="Target ₹ *" className="glass-input rounded-xl px-3 py-2 text-sm" required />
              <input type="number" value={goalCurrent} onChange={(e) => setGoalCurrent(e.target.value)} placeholder="Saved ₹" className="glass-input rounded-xl px-3 py-2 text-sm" />
              <select value={goalKind} onChange={(e) => setGoalKind(e.target.value as 'savings' | 'wishlist')} className="glass-input rounded-xl px-2.5 py-2 text-sm">
                <option value="savings">Savings Goal</option>
                <option value="wishlist">Wishlist Item</option>
              </select>
              <input type="date" value={goalDate} onChange={(e) => setGoalDate(e.target.value)} className="glass-input rounded-xl px-2.5 py-2 text-sm" />
              <button type="submit" className="btn-accent rounded-xl py-2 text-sm font-semibold sm:col-span-2 lg:col-span-6">
                Add Goal
              </button>
            </form>
          </GlassCard>

          <div className="grid gap-3 md:grid-cols-2">
            {state.money.goals.map((g) => {
              const pct = g.targetAmount > 0 ? (g.currentAmount / g.targetAmount) * 100 : 0;
              return (
                <GlassCard key={g.id} className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                        style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}
                      >
                        {g.kind}
                      </span>
                      <h4 className="mt-1 font-display text-base font-bold text-primary">{g.title}</h4>
                      {g.targetDate && <p className="text-[11px] text-muted">Target: {g.targetDate}</p>}
                    </div>
                    <button
                      onClick={() =>
                        updateState((prev) => ({
                          ...prev,
                          money: { ...prev.money, goals: prev.money.goals.filter((x) => x.id !== g.id) },
                        }))
                      }
                      className="rounded p-1 text-muted hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono-clock font-semibold text-primary">
                      {formatINR(g.currentAmount)}
                    </span>
                    <span className="text-muted">
                      / {formatINR(g.targetAmount)} ({Math.round(pct)}%)
                    </span>
                  </div>
                  <ProgressBar value={pct} />
                  <div className="flex gap-2">
                    {[1000, 5000, 10000].map((inc) => (
                      <button
                        key={inc}
                        onClick={() =>
                          updateState((prev) => ({
                            ...prev,
                            money: {
                              ...prev.money,
                              goals: prev.money.goals.map((x) =>
                                x.id === g.id
                                  ? { ...x, currentAmount: Math.min(x.targetAmount, x.currentAmount + inc) }
                                  : x
                              ),
                            },
                          }))
                        }
                        className="glass-subtle rounded-lg px-2.5 py-1 text-[11px] font-medium text-primary hover:bg-white/15"
                      >
                        +₹{(inc / 1000).toFixed(0)}k
                      </button>
                    ))}
                  </div>
                </GlassCard>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
