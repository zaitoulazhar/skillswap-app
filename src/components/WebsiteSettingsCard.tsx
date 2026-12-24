"use client";

import { useEffect, useState } from "react";

export function WebsiteSettingsCard() {
  const [voiceLanguage, setVoiceLanguage] = useState("Roman Urdu / Urdu (UR)");
  const [themeMode, setThemeMode] = useState<"dark" | "light">("dark");
  const [accent, setAccent] = useState("Forest Green");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const syncTheme = () => {
      const attrTheme = document.documentElement.getAttribute("data-theme");
      const savedTheme = window.localStorage.getItem("theme");
      if (attrTheme === "light" || attrTheme === "dark") {
        setThemeMode(attrTheme);
      } else if (savedTheme === "light" || savedTheme === "dark") {
        setThemeMode(savedTheme);
      }
    };

    syncTheme();

    const raw = window.localStorage.getItem("skillswap_settings");
    if (raw) {
      try {
        const data = JSON.parse(raw);
        if (data.voiceLanguage) setVoiceLanguage(data.voiceLanguage);
        if (data.accent) setAccent(data.accent);
      } catch {
        // ignore invalid JSON
      }
    }

    window.addEventListener("storage", syncTheme);
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    return () => {
      window.removeEventListener("storage", syncTheme);
      observer.disconnect();
    };
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    document.documentElement.setAttribute("data-theme", themeMode);
    window.localStorage.setItem("theme", themeMode);
    window.localStorage.setItem(
      "skillswap_settings",
      JSON.stringify({ voiceLanguage, themeMode, accent })
    );
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-[var(--text-main)]">
          Website Settings
        </h2>
        <p className="text-sm text-[var(--text-muted)]">
          Language, theme mode aur app preferences set karo.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[var(--text-main)]">
            Default Voice Language
          </label>
          <select
            value={voiceLanguage}
            onChange={(e) => setVoiceLanguage(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none transition focus:border-[var(--accent)]"
          >
            <option value="Roman Urdu / Urdu (UR)">Roman Urdu / Urdu (UR)</option>
            <option value="English (EN)">English (EN)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[var(--text-main)]">
            Theme Mode
          </label>
          <select
            value={themeMode}
            onChange={(e) => setThemeMode(e.target.value as "dark" | "light")}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none transition focus:border-[var(--accent)]"
          >
            <option value="dark">Dark</option>
            <option value="light">Light</option>
          </select>
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--text-main)]">
          Theme Accent
        </label>
        <select
          value={accent}
          onChange={(e) => setAccent(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none transition focus:border-[var(--accent)]"
        >
          <option value="Forest Green">Forest Green (Current)</option>
        </select>
      </div>

      <div className="flex items-center justify-end gap-3 pt-1">
        {saved && (
          <span className="text-sm font-medium text-[var(--accent)]">
            Settings save ho gayi.
          </span>
        )}
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Save Settings
        </button>
      </div>
    </form>
  );
}
