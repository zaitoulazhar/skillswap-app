"use client";

import { useEffect, useState } from "react";

const SETTINGS_KEY = "skillswap_settings_v1";

type SettingsState = {
  onDemandVoiceTranslation: boolean;
  dmNotifications: boolean;
  showOnlineStatus: boolean;
  cursorAura: boolean;
};

const defaultSettings: SettingsState = {
  onDemandVoiceTranslation: true,
  dmNotifications: true,
  showOnlineStatus: true,
  cursorAura: true,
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

  const persistSettings = (next: SettingsState) => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("skillswap:settings-updated"));
    } catch {
      // Ignore storage errors
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    persistSettings(settings);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-main)]">Settings</h1>
        <p className="text-sm text-[var(--text-muted)]">
          Obsidian Aurora theme locked hai; voice, chat aur cursor aura ki tarjeehat yahan manage karein.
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
              Text khud nahi khulega — See Translation par click karne par hi translation zahir hogi.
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
              Naye niji swap paighamon ka indicator faal rakhein.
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

        <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              Online Status
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Peers ko zahir karein ke aap swap ke liye dastiyab hain.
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

        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-main)]">
              Cursor Glow &amp; Glitter
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Cursor ghumane par background spotlight aur sparkles zahir karein.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.cursorAura}
            onChange={(e) => {
              const next = { ...settings, cursorAura: e.target.checked };
              setSettings(next);
              persistSettings(next);
            }}
            className="h-4 w-4 accent-[#7c5cff]"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          {saved && (
            <span className="text-xs font-semibold text-emerald-400">
              Settings mehfooz ho gayin.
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
