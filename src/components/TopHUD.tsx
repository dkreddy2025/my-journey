import React, { useRef, useState } from 'react';
import {
  Bell,
  Download,
  FileJson,
  FileSpreadsheet,
  LogOut,
  Menu,
  Moon,
  Search,
  Sun,
  Upload,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { SEASON_META } from '../data/constants';
import type { SeasonPreference } from '../types/lifeos';

interface TopHUDProps {
  onOpenMobileMenu: () => void;
}

const SEASON_OPTIONS: { id: SeasonPreference; label: string }[] = [
  { id: 'auto', label: 'Auto' },
  { id: 'spring', label: 'Spring' },
  { id: 'summer', label: 'Summer' },
  { id: 'autumn', label: 'Autumn' },
  { id: 'winter', label: 'Winter' },
];

export const TopHUD: React.FC<TopHUDProps> = ({ onOpenMobileMenu }) => {
  const {
    ist,
    state,
    activeSeason,
    setSeasonPreference,
    toggleTheme,
    setSearchOpen,
    setRemindersOpen,
    reminders,
    exportJSON,
    exportCSV,
    importJSON,
    logout,
  } = useLifeOS();

  const [backupMenuOpen, setBackupMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const ownerName = state.settings.ownerName || 'Kishore';

  const handleImportChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await importJSON(file);
    }
    e.target.value = '';
    setBackupMenuOpen(false);
  };

  return (
    <header className="glass-strong sticky top-0 z-30 border-b border-slate-400/20 px-3 py-2.5 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Mobile menu + Dynamic Greeting */}
        <div className="flex min-w-0 items-center gap-2.5">
          <button
            onClick={onOpenMobileMenu}
            className="glass-subtle rounded-xl p-2 text-primary lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h2 className="font-display truncate text-base sm:text-lg font-bold leading-tight text-primary">
              {ist.greeting}, {ownerName}
            </h2>
            <p className="truncate text-[11px] sm:text-xs text-muted">
              {SEASON_META[activeSeason].emoji} {SEASON_META[activeSeason].label} twilight
              {state.settings.seasonPreference === 'auto' ? ' (Auto)' : ''} · My Journey
            </p>
          </div>
        </div>

        {/* Right HUD: Search, IST Clock & Date, Season Switcher, Theme, Reminders, Backup, Logout */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {/* Global Search button */}
          <button
            onClick={() => setSearchOpen(true)}
            className="glass-subtle flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-xs text-secondary hover:text-primary"
            title="Global Search (Ctrl+K)"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden xl:inline">Search...</span>
            <kbd className="hidden xl:inline rounded bg-slate-500/20 px-1.5 py-0.5 text-[10px] text-muted">
              ⌘K
            </kbd>
          </button>

          {/* Season Switcher */}
          <select
            aria-label="Season theme switcher"
            value={state.settings.seasonPreference}
            onChange={(e) => setSeasonPreference(e.target.value as SeasonPreference)}
            className="glass-input rounded-xl px-2 py-1.5 text-xs font-medium cursor-pointer"
          >
            {SEASON_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.id === 'auto'
                  ? `Auto (${SEASON_META[ist.autoSeason].emoji})`
                  : `${SEASON_META[opt.id].emoji} ${opt.label}`}
              </option>
            ))}
          </select>

          {/* Dark / Light Toggle */}
          <button
            onClick={toggleTheme}
            className="glass-subtle rounded-xl p-1.5 text-primary hover:bg-white/15"
            aria-label={`Switch to ${state.settings.theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${state.settings.theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {state.settings.theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-300" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          {/* Reminders badge */}
          <button
            onClick={() => setRemindersOpen(true)}
            className="glass-subtle relative rounded-xl p-1.5 text-primary hover:bg-white/15"
            aria-label="Open reminders"
            title="Reminders & Upcoming"
          >
            <Bell className="h-4 w-4" />
            {reminders.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white shadow">
                {reminders.length > 9 ? '9+' : reminders.length}
              </span>
            )}
          </button>

          {/* Export / Backup Menu */}
          <div className="relative">
            <button
              onClick={() => setBackupMenuOpen((v) => !v)}
              className="glass-subtle rounded-xl p-1.5 text-primary hover:bg-white/15"
              aria-label="Backup and export"
              title="Backup & Export (JSON / CSV)"
            >
              <Download className="h-4 w-4" />
            </button>
            {backupMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setBackupMenuOpen(false)}
                />
                <div className="glass-strong absolute right-0 top-10 z-50 w-56 rounded-2xl p-2 shadow-2xl section-enter">
                  <p className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                    Export & Backup
                  </p>
                  <button
                    onClick={async () => {
                      setBackupMenuOpen(false);
                      await exportJSON();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-primary hover:bg-white/10"
                  >
                    <FileJson className="h-4 w-4 text-sky-400" />
                    <div>
                      <div className="font-medium">Full Backup (JSON)</div>
                      <div className="text-[10px] text-muted">Includes text & photos</div>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setBackupMenuOpen(false);
                      exportCSV();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-primary hover:bg-white/10"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-emerald-400" />
                    <div>
                      <div className="font-medium">Summary Sheet (CSV)</div>
                      <div className="text-[10px] text-muted">Todos, ₹ Money, Jobs, Diary</div>
                    </div>
                  </button>
                  <div className="my-1 h-px bg-slate-400/20" />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-xs text-primary hover:bg-white/10"
                  >
                    <Upload className="h-4 w-4 text-amber-400" />
                    <div>
                      <div className="font-medium">Restore Backup</div>
                      <div className="text-[10px] text-muted">Import JSON file</div>
                    </div>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    className="hidden"
                    onChange={handleImportChange}
                  />
                </div>
              </>
            )}
          </div>

          {/* Logout */}
          <button
            onClick={logout}
            className="glass-subtle rounded-xl p-1.5 text-primary hover:bg-rose-500/20 hover:text-rose-400"
            aria-label="Logout"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>

          {/* Live IST Clock & Date Pill */}
          <div className="glass-subtle flex flex-col items-end rounded-xl px-2.5 py-1 leading-tight">
            <div className="font-mono-clock flex items-baseline gap-1 text-xs sm:text-sm font-semibold text-primary">
              <span>{ist.timeDisplay}</span>
              <span className="text-[10px] font-medium text-muted">{ist.period} IST</span>
            </div>
            <div className="text-[10px] text-muted">{ist.dateDisplay}</div>
          </div>
        </div>
      </div>
    </header>
  );
};
