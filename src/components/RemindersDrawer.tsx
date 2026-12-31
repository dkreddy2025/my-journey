import React from 'react';
import { Bell, CheckCircle2, ArrowRight, X } from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';

export const RemindersDrawer: React.FC = () => {
  const { remindersOpen, setRemindersOpen, reminders, setActiveSection } = useLifeOS();

  if (!remindersOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm"
      onClick={() => setRemindersOpen(false)}
    >
      <div
        className="glass-strong flex h-full w-full max-w-sm flex-col p-5 shadow-2xl section-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between border-b border-slate-400/20 pb-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <h3 className="font-display text-lg font-semibold text-primary">Reminders</h3>
            <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-xs font-semibold text-rose-400">
              {reminders.length}
            </span>
          </div>
          <button
            onClick={() => setRemindersOpen(false)}
            className="rounded-lg p-1 text-muted hover:text-primary"
            aria-label="Close reminders"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
          {reminders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <CheckCircle2 className="mb-2 h-8 w-8 text-emerald-400" />
              <p className="text-sm font-medium text-primary">All caught up!</p>
              <p className="mt-1 text-xs text-muted">No pending alerts right now.</p>
            </div>
          ) : (
            reminders.map((rem) => (
              <button
                key={rem.id}
                onClick={() => {
                  setActiveSection(rem.targetSection);
                  setRemindersOpen(false);
                }}
                className="glass-subtle flex w-full items-center justify-between gap-3 rounded-xl p-3 text-left hover:bg-white/15 transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        rem.urgency === 'today'
                          ? 'bg-rose-400'
                          : rem.urgency === 'soon'
                            ? 'bg-amber-400'
                            : 'bg-sky-400'
                      }`}
                    />
                    <p className="truncate text-sm font-medium text-primary">{rem.title}</p>
                  </div>
                  <p className="mt-0.5 pl-4 text-xs text-muted">{rem.subtitle}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
