"use client";

import { useEffect, useState } from "react";

type SettingsState = {
  showOnlineStatus: boolean;
  compactCards: boolean;
};

type CursorState = {
  enabled: boolean;
  sparks: boolean;
};

const SETTINGS_KEY = "skillswap_settings_v1";
const CURSOR_KEY = "skillswap_cursor_v1";

const DEFAULT_SETTINGS: SettingsState = {
  showOnlineStatus: true,
  compactCards: false,
};

const DEFAULT_CURSOR: CursorState = {
  enabled: true,
  sparks: true,
};

function readSettings(): SettingsState {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<SettingsState>;
    return {
      showOnlineStatus: parsed.showOnlineStatus ?? true,
      compactCards: parsed.compactCards ?? false,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function readCursor(): CursorState {
  try {
    const raw = window.localStorage.getItem(CURSOR_KEY);
    if (!raw) return DEFAULT_CURSOR;
    const parsed = JSON.parse(raw) as Partial<CursorState>;
    return {
      enabled: parsed.enabled ?? true,
      sparks: parsed.sparks ?? true,
    };
  } catch {
    return DEFAULT_CURSOR;
  }
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<SettingsState>(DEFAULT_SETTINGS);
  const [cursor, setCursor] = useState<CursorState>(DEFAULT_CURSOR);
  const [statusNote, setStatusNote] = useState("");

  useEffect(() => {
    setSettings(readSettings());
    setCursor(readCursor());
  }, []);

  const updateSettings = (next: SettingsState) => {
    setSettings(next);
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("skillswap:settings-updated"));
    } catch {
      // Ignore storage write errors
    }
    setStatusNote("Settings save ho gayi hain.");
  };

  const updateCursor = (next: CursorState) => {
    setCursor(next);
    try {
      window.localStorage.setItem(CURSOR_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("skillswap:cursor-updated"));
    } catch {
      // Ignore storage write errors
    }
    setStatusNote("Cursor settings update ho gayi hain.");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="aurora-card space-y-5 rounded-3xl p-6 md:p-8">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
            Settings
          </h1>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Online presence, aurora cursor glow, aur card density ko yahin se control karein.
          </p>
        </div>

        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div>
              <p className="text-sm font-bold text-[var(--text-main)]">
                Show Online Presence
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Sidebar profile card ke green active dot ko on/off karein.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.showOnlineStatus}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  showOnlineStatus: e.target.checked,
                })
              }
              className="h-5 w-5 accent-purple-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div>
              <p className="text-sm font-bold text-[var(--text-main)]">
                Aurora Cursor Glow
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Pointer ke saath purple aur sky aurora glow active rakhein.
              </p>
            </div>
            <input
              type="checkbox"
              checked={cursor.enabled}
              onChange={(e) =>
                updateCursor({
                  ...cursor,
                  enabled: e.target.checked,
                })
              }
              className="h-5 w-5 accent-purple-500"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
            <div>
              <p className="text-sm font-bold text-[var(--text-main)]">
                Compact Cards
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Explore aur swap cards ki spacing ko thoda tight karein.
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.compactCards}
              onChange={(e) =>
                updateSettings({
                  ...settings,
                  compactCards: e.target.checked,
                })
              }
              className="h-5 w-5 accent-purple-500"
            />
          </label>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="text-xs font-semibold text-emerald-300">
            {statusNote}
          </span>
          <button
            type="button"
            onClick={() => {
              updateSettings(DEFAULT_SETTINGS);
              updateCursor(DEFAULT_CURSOR);
            }}
            className="btn-aurora-primary rounded-xl bg-gradient-to-r from-purple-500 to-sky-400 px-5 py-2 text-xs font-bold text-slate-950 transition hover:brightness-105"
          >
            Reset Defaults
          </button>
        </div>
      </section>
    </div>
  );
}
