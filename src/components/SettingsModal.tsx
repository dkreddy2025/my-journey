import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useLifeOS } from '../context/LifeOSContext';
import { PROFILE } from '../config/profile';
import { Modal } from './ui/GlassCard';

export const SettingsModal: React.FC = () => {
  const { settingsOpen, setSettingsOpen, state, updateState, notify } = useLifeOS();
  const [appName, setAppName] = useState(state.settings.appName || PROFILE.appName);
  const [appSubtitle, setAppSubtitle] = useState(state.settings.appSubtitle || PROFILE.appSubtitle);
  const [ownerName, setOwnerName] = useState(state.settings.ownerName || PROFILE.greetingName);

  useEffect(() => {
    if (settingsOpen) {
      setAppName(state.settings.appName || PROFILE.appName);
      setAppSubtitle(state.settings.appSubtitle || PROFILE.appSubtitle);
      setOwnerName(state.settings.ownerName || PROFILE.greetingName);
    }
  }, [settingsOpen, state.settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        appName: appName.trim() || PROFILE.appName,
        appSubtitle: appSubtitle.trim() || PROFILE.appSubtitle,
        ownerName: ownerName.trim() || PROFILE.greetingName,
      },
    }));
    notify('Branding & profile settings saved');
    setSettingsOpen(false);
  };

  const handleReset = () => {
    setAppName(PROFILE.appName);
    setAppSubtitle(PROFILE.appSubtitle);
    setOwnerName(PROFILE.greetingName);
  };

  return (
    <Modal
      open={settingsOpen}
      onClose={() => setSettingsOpen(false)}
      title="Settings & Branding"
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSave} className="space-y-4">
        <p className="text-xs leading-relaxed text-secondary">
          Customize your workspace identity. Defaults are loaded from{' '}
          <code className="rounded bg-slate-500/20 px-1.5 py-0.5 text-primary">
            src/config/profile.ts
          </code>
          .
        </p>

        <label className="block text-xs font-medium text-secondary">
          App Name
          <input
            value={appName}
            onChange={(e) => setAppName(e.target.value)}
            placeholder={PROFILE.appName}
            className="glass-input font-telugu mt-1 w-full rounded-xl px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-secondary">
          App Subtitle
          <input
            value={appSubtitle}
            onChange={(e) => setAppSubtitle(e.target.value)}
            placeholder={PROFILE.appSubtitle}
            className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-secondary">
          Greeting Name
          <input
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
            placeholder={PROFILE.greetingName}
            className="glass-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
          />
        </label>

        <div className="flex items-center justify-between gap-2 border-t border-slate-400/15 pt-3">
          <button
            type="button"
            onClick={handleReset}
            className="glass-subtle inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium text-secondary hover:text-primary transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen(false)}
              className="glass-subtle rounded-xl px-3.5 py-2 text-xs font-medium text-secondary hover:text-primary"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Save className="h-3.5 w-3.5" />
              Save
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
