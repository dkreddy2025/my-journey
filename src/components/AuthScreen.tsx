import { signInWithGoogle } from '../firebase';
import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, Sparkles, User, Cloud, HardDrive } from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { SEASON_META } from '../data/constants';
import { SeasonalBackground } from './SeasonalBackground';

export const AuthScreen: React.FC = () => {
  const {
    loginWithEmail,
    registerWithEmail,
    enterDemoMode,
    activeSeason,
    state,
    ist,
    firebaseAvailable,
  } = useLifeOS();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('Kishore');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'login') {
        await loginWithEmail(email.trim(), password);
      } else {
        await registerWithEmail(name.trim() || 'Kishore', email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Try Demo Mode.');
    } finally {
      setBusy(false);
    }
  };
  const [googleLoading, setGoogleLoading] = useState(false);
  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true);
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in failed:', err);
    } finally {
      setGoogleLoading(false);
    }
  };


  return (
    <div className="relative flex min-h-screen w-full items-center justify-center p-4">
      <SeasonalBackground season={activeSeason} theme={state.settings.theme} />
      <div className="glass-strong w-full max-w-md rounded-3xl p-6 sm:p-8 section-enter">
        <div className="mb-6 text-center">
          <div
            className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-lg"
            style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-2))' }}
          >
            <Sparkles className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-primary">My Journey</h1>
          <p className="mt-1 text-sm text-secondary">
            {ist.greeting} · {SEASON_META[activeSeason].emoji} {SEASON_META[activeSeason].label} Twilight
          </p>
          <p className="font-mono-clock mt-1 text-xs text-muted">
            {ist.timeDisplay} {ist.period} IST · {ist.dateDisplay}
          </p>
        </div>

        <div className="mb-4 flex items-center justify-center gap-2 rounded-xl bg-slate-500/15 px-3 py-2 text-xs text-secondary">
          {firebaseAvailable ? (
            <>
              <Cloud className="h-3.5 w-3.5 text-emerald-400" />
              <span>Firebase Auth & Firestore sync enabled</span>
            </>
          ) : (
            <>
              <HardDrive className="h-3.5 w-3.5 text-sky-400" />
              <span></span>
            </>
          )}
        </div>

        <div className="mb-4 grid grid-cols-2 rounded-xl border border-slate-400/20 bg-slate-900/20 dark:bg-white/10 p-1 text-sm font-medium">
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white text-slate-900 font-medium py-2.5 px-4 hover:bg-white/90 transition disabled:opacity-50"
        >
          Continue with Google
        </button>

          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`rounded-lg py-1.5 transition ${
              mode === 'login'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-white/25 dark:text-white'
                : 'text-secondary hover:text-primary'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`rounded-lg py-1.5 transition ${
              mode === 'register'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-white/25 dark:text-white'
                : 'text-secondary hover:text-primary'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <div className="relative">
              <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="glass-input w-full rounded-xl py-2.5 pl-10 pr-3 text-sm"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="glass-input w-full rounded-xl py-2.5 pl-10 pr-3 text-sm"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type={showPwd ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 6 chars)"
              className="glass-input w-full rounded-xl py-2.5 pl-10 pr-10 text-sm"
              required
            />
            <button
              type="button"
              onClick={() => setShowPwd((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-primary"
              aria-label="Toggle password visibility"
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs text-rose-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="btn-accent w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {busy ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Workspace'}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-muted">
          <div className="h-px flex-1 bg-slate-400/25" />
          <span>or</span>
          <div className="h-px flex-1 bg-slate-400/25" />
        </div>

        <button
          type="button"
          onClick={enterDemoMode}
          className="w-full rounded-xl border border-slate-400/35 bg-white/80 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-white dark:border-white/20 dark:bg-white/12 dark:text-white dark:hover:bg-white/20"
        >
          Continue in Local Demo Mode
        </button>

        <p className="mt-4 text-center text-[11px] text-muted">
          Your diary, your goals, your journey.✨
        </p>
      </div>
    </div>
  );
};
