import React, { useState } from 'react';
import { X } from 'lucide-react';
import { LifeOSProvider, useLifeOS } from './context/LifeOSContext';
import { SeasonalBackground } from './components/SeasonalBackground';
import { AuthScreen } from './components/AuthScreen';
import { TopHUD } from './components/TopHUD';
import { SidebarNav } from './components/SidebarNav';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { RemindersDrawer } from './components/RemindersDrawer';
import { TodaySection } from './sections/TodaySection';
import { WorkGrowthSection } from './sections/WorkGrowthSection';
import { HealthMindSection } from './sections/HealthMindSection';
import { MoneySection } from './sections/MoneySection';
import { LifePeopleSection } from './sections/LifePeopleSection';
import { FunWishlistSection } from './sections/FunWishlistSection';
import { CalendarResetSection } from './sections/CalendarResetSection';
import { IdentitySection } from './sections/IdentitySection';
import { DiarySection } from './sections/DiarySection';

const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useLifeOS();
  if (toasts.length === 0) return null;
  return (
    <div className="fixed bottom-16 right-4 z-[80] flex flex-col gap-2 lg:bottom-5">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`glass-strong flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium shadow-xl section-enter ${
            t.tone === 'error'
              ? 'border-rose-400/50 text-rose-300'
              : t.tone === 'info'
                ? 'border-sky-400/50 text-sky-200'
                : 'border-emerald-400/40 text-primary'
          }`}
        >
          <span>{t.message}</span>
          <button
            onClick={() => dismissToast(t.id)}
            className="text-muted hover:text-primary"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

const AppShell: React.FC = () => {
  const { user, authLoading, activeSection, activeSeason, state, openResumeSection } = useLifeOS();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-200">
        Loading My Journey...
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <AuthScreen />
        <ToastStack />
      </>
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'today':
        return <TodaySection />;
      case 'work':
        return <WorkGrowthSection />;
      case 'health':
        return <HealthMindSection />;
      case 'money':
        return <MoneySection />;
      case 'life':
        return <LifePeopleSection />;
      case 'fun':
        return <FunWishlistSection />;
      case 'calendar':
        return <CalendarResetSection />;
      case 'identity':
        return <IdentitySection />;
      case 'diary':
        return <DiarySection />;
      default:
        return <TodaySection />;
    }
  };

  return (
    <div className="relative flex min-h-screen w-full">
      <SeasonalBackground season={activeSeason} theme={state.settings.theme} />

      <SidebarNav
        mobileDrawerOpen={mobileDrawerOpen}
        onCloseMobileDrawer={() => setMobileDrawerOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHUD onOpenMobileMenu={() => setMobileDrawerOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 pb-24 sm:px-6 lg:pb-8">
          <div key={activeSection}>{renderSection()}</div>
          <footer className="glass-subtle mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs text-secondary">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold text-primary">Kishore Reddy</span>
              <span className="text-muted">·</span>
              <a href="mailto:dkreddy2025@gmail.com" className="hover:text-primary transition">
                dkreddy2025@gmail.com
              </a>
              <span className="text-muted hidden sm:inline">·</span>
              <a
                href="https://github.com/dkreddy2025"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition hidden sm:inline"
              >
                github.com/dkreddy2025
              </a>
              <span className="text-muted hidden md:inline">·</span>
              <a
                href="https://linkedin.com/in/kishorereddy945"
                target="_blank"
                rel="noreferrer"
                className="hover:text-primary transition hidden md:inline"
              >
                linkedin.com/in/kishorereddy945
              </a>
            </div>
            <button
              type="button"
              onClick={openResumeSection}
              className="font-semibold hover:underline transition"
              style={{ color: 'var(--accent)' }}
            >
              Resume & Certifications →
            </button>
          </footer>
        </main>
      </div>

      <GlobalSearchModal />
      <RemindersDrawer />
      <ToastStack />
    </div>
  );
};

export default function App() {
  return (
    <LifeOSProvider>
      <AppShell />
    </LifeOSProvider>
  );
}
