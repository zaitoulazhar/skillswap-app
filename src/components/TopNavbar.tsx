"use client";

import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";

const TAGLINE = "Learn. Share. Grow Together.";

export function TopNavbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 md:hidden">
            <BrandLogo sizeClass="h-8 w-8" priorityLabel="SkillSwap Ai" />
            <span className="text-sm font-bold text-[var(--text-main)]">
              SkillSwap AI
            </span>
          </Link>
          <span className="hidden text-xs font-medium text-[var(--text-muted)] sm:inline">
            {TAGLINE}
          </span>
        </div>

        <div className="flex items-center">
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
