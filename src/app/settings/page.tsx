"use client";

import { useEffect, useState } from "react";

const SETTINGS_KEY = "skillswap_settings_v1";
const CURSOR_KEY = "skillswap_cursor_v1";

type SettingsState = {
  cursorGlow: boolean;
  matchAlerts: boolean;
  showOnlineStatus: boolean;
};

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>({
    cursorGlow: true,
    matchAlerts: true,
    showOnlineStatus: true,
  });
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      const cursorRaw = window.localStorage.getItem(CURSOR_KEY);
      const parsed = raw ? (JSON.parse(raw) as Partial<SettingsState>) : {};
      setSettings({
        cursorGlow:
          cursorRaw === "false"
            ? false
            : typeof parsed.cursorGlow === "boolean"
              ? parsed.cursorGlow
              : true,
        matchAlerts:
          typeof parsed.matchAlerts === "boolean" ? parsed.matchAlerts : true,
        showOnlineStatus:
          typeof parsed.showOnlineStatus === "boolean"
            ? parsed.showOnlineStatus
            : true,
      });
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleSetting = (key: keyof SettingsState) => {
    setSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
        if (key === "cursorGlow") {
          window.localStorage.setItem(
            CURSOR_KEY,
            next.cursorGlow ? "true" : "false"
          );
          window.dispatchEvent(new Event("skillswap:cursor-updated"));
        }
        window.dispatchEvent(new Event("skillswap:settings-updated"));
      } catch {
        // Ignore storage errors
      }
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 1800);
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <section className="aurora-card rounded-3xl p-6 md:p-8">
        <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Apni Obsidian Aurora appearance aur workspace preferences control karein.
        </p>

        <div className="mt-6 space-y-3">
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-main)]">
                Aurora Cursor Glow &amp; Sparkle
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Purple-cyan aura ring aur diamond cursor trail on/off karein.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.cursorGlow}
              onChange={() => toggleSetting("cursorGlow")}
              className="h-5 w-5 rounded accent-purple-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-main)]">
                Instant Match Alerts
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Nayi skill swap request aane par notification dikhayein.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.matchAlerts}
              onChange={() => toggleSetting("matchAlerts")}
              className="h-5 w-5 rounded accent-purple-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div>
              <p className="text-sm font-semibold text-[var(--text-main)]">
                Show Online Presence
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Doosre members ko apna live active dot dikhayein.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.showOnlineStatus}
              onChange={() => toggleSetting("showOnlineStatus")}
              className="h-5 w-5 rounded accent-purple-500"
            />
          </label>
        </div>

        {savedNotice && (
          <p className="mt-4 text-xs font-semibold text-emerald-400">
            Settings save ho gayi hain ✓
          </p>
        )}
      </section>
    </div>
  );
}
