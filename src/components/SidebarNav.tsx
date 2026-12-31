import React from 'react';
import {
  BookHeart,
  Briefcase,
  CalendarRange,
  Compass,
  HeartPulse,
  IndianRupee,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { NAV_ITEMS } from '../data/constants';
import type { NavSectionId } from '../types/lifeos';

const ICON_MAP: Record<NavSectionId, React.FC<{ className?: string }>> = {
  today: Sun,
  work: Briefcase,
  health: HeartPulse,
  money: IndianRupee,
  life: Users,
  fun: Compass,
  calendar: CalendarRange,
  identity: Sparkles,
  diary: BookHeart,
};

const MOBILE_PRIMARY_TABS: NavSectionId[] = ['today', 'work', 'money', 'calendar', 'diary'];

interface SidebarNavProps {
  mobileDrawerOpen: boolean;
  onCloseMobileDrawer: () => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  mobileDrawerOpen,
  onCloseMobileDrawer,
}) => {
  const { activeSection, setActiveSection, state, user } = useLifeOS();

  const handleSelect = (id: NavSectionId) => {
    setActiveSection(id);
    onCloseMobileDrawer();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[276px] lg:shrink-0 lg:flex-col">
        <div className="glass-strong sticky top-0 flex h-screen flex-col border-r border-slate-400/20 px-3 py-4">
          <div className="mb-5 flex items-center gap-2.5 px-2">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-md"
              style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
            >
              <Sparkles className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display truncate text-sm font-bold text-primary">My Journey</div>
              <div className="truncate text-[11px] text-muted">{state.settings.ownerName}'s Sanctuary</div>
            </div>
          </div>

          <nav className="flex-1 space-y-1 overflow-y-auto pr-1" aria-label="Main navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = ICON_MAP[item.id];
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? 'text-white shadow-lg'
                      : 'text-secondary hover:bg-white/10 hover:text-primary'
                  }`}
                  style={
                    isActive
                      ? {
                          background: 'linear-gradient(135deg, var(--accent), var(--accent-2))',
                          boxShadow: '0 6px 18px var(--accent-glow)',
                        }
                      : undefined
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="leading-snug">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-4 rounded-xl border border-slate-400/20 bg-slate-500/10 p-3 text-xs">
            <div className="font-semibold text-primary truncate">{user?.displayName || 'Kishore'}</div>
            <div className="mt-0.5 truncate text-[11px] text-muted">
              {user?.mode === 'firebase' ? 'Cloud Synced (Firebase)' : 'Local Persistent Mode'}
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Full Slide-over Drawer (all 9 sections) */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobileDrawer}
        >
          <div
            className="glass-strong flex h-full w-72 max-w-[82vw] flex-col p-4 section-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-400/20 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" style={{ color: 'var(--accent)' }} />
                <span className="font-display font-bold text-primary">My Journey</span>
              </div>
              <button
                onClick={onCloseMobileDrawer}
                className="rounded-lg p-1 text-muted hover:text-primary"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = ICON_MAP[item.id];
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                      isActive ? 'text-white shadow' : 'text-secondary hover:bg-white/10'
                    }`}
                    style={
                      isActive
                        ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }
                        : undefined
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <div className="truncate">{item.label}</div>
                      <div className={`truncate text-[10px] ${isActive ? 'text-white/80' : 'text-muted'}`}>
                        {item.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="glass-strong fixed bottom-0 left-0 right-0 z-30 flex items-center justify-around border-t border-slate-400/20 px-1 py-1.5 lg:hidden"
        aria-label="Bottom navigation"
      >
        {MOBILE_PRIMARY_TABS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = ICON_MAP[id];
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              onClick={() => handleSelect(id)}
              className={`flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[10px] font-medium transition ${
                isActive ? 'text-white' : 'text-muted'
              }`}
              style={
                isActive
                  ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }
                  : undefined
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
