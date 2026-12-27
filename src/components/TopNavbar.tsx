"use client";

import { ThemeToggle } from "@/components/ThemeToggle";

const TAGLINE = "Learn. Share. Grow Together.";

export function TopNavbar() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/80 px-4 backdrop-blur-xl sm:px-6">
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold tracking-wide text-[var(--text-muted)] sm:text-sm">
          {TAGLINE}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
      </div>
    </header>
  );
}
