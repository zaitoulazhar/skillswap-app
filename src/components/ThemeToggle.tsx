"use client";

import { useEffect, useState } from "react";

type ThemeMode = "dark" | "light";

const STORAGE_KEY = "skillswap_settings_v1";

function readTheme(): ThemeMode {
  if (typeof window === "undefined") return "dark";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { theme?: string };
      if (parsed.theme === "light" || parsed.theme === "dark") {
        return parsed.theme;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  const attr = document.documentElement.dataset.theme;
  return attr === "light" ? "light" : "dark";
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  root.dataset.theme = mode;
  root.classList.toggle("dark", mode === "dark");
  root.classList.toggle("light", mode === "light");

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...parsed, theme: mode })
    );
    window.dispatchEvent(new Event("skillswap:settings-updated"));
  } catch {
    // Ignore storage write errors
  }
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeMode>("dark");

  useEffect(() => {
    const current = readTheme();
    setTheme(current);
    applyTheme(current);

    const onSync = () => setTheme(readTheme());
    window.addEventListener("storage", onSync);
    window.addEventListener("skillswap:settings-updated", onSync);
    return () => {
      window.removeEventListener("storage", onSync);
      window.removeEventListener("skillswap:settings-updated", onSync);
    };
  }, []);

  const toggle = () => {
    const next: ThemeMode = theme === "dark" ? "light" : "dark";
    setTheme(next);
    applyTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle light or dark theme"
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-sm text-[var(--text-main)] transition hover:border-[var(--accent)]"
    >
      {theme === "dark" ? "☀" : "☾"}
    </button>
  );
}
