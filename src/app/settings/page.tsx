"use client";

import { useEffect, useState } from "react";

const SETTINGS_KEY = "skillswap_settings_v1";

type SettingsState = {
  onDemandVoiceTranslation: boolean;
  dmNotifications: boolean;
  showOnlineStatus: boolean;
};

const defaultSettings: SettingsState = {
  onDemandVoiceTranslation: true,
  dmNotifications: true,
  showOnlineStatus: true,
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(defaultSettings);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SettingsState>;
      setSettings((prev) => ({ ...prev, ...parsed }));
    } catch {
      // Ignore invalid JSON
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
      window.dispatchEvent(new Event("skillswap:settings-updated"));
    } catch {
      // Ignore storage errors
    }
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-main)]">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Obsidian Aurora theme locked hai; voice aur chat preferences yahan manage karo.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6"
      >
        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              Voice Translation Button (See Translation)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Text khud nahi khulega — See Translation par click karne par hi translation dikhegi.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.onDemandVoiceTranslation}
            onChange={(e) =>
              setSettings((prev) => ({
                ...prev,
                onDemandVoiceTranslation: e.target.checked,
              }))
            }
            className="h-4 w-4 accent-[#7c5cff]"
          />
        </div>

        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              Direct Message Alerts
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Naye private swap messages ka indicator active rakho.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.dmNotifications}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, dmNotifications: e.target.checked }))
            }
            className="h-4 w-4 accent-[#7c5cff]"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              Online Status
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Peers ko dikhao ke tum swap ke liye available ho.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.showOnlineStatus}
            onChange={(e) =>
              setSettings((prev) => ({ ...prev, showOnlineStatus: e.target.checked }))
            }
            className="h-4 w-4 accent-[#7c5cff]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="text-xs font-semibold text-emerald-400">
              Settings save ho gayin.
            </span>
          )}
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-[#7c5cff] to-[#6344f5] px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:brightness-110"
          >
            Save Settings
          </button>
        </div>
      </form>
    </div>
  );
}
