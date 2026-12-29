"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";
import { ThemeToggle } from "@/components/ThemeToggle";

const TAGLINE = "Learn. Share. Grow Together.";

const MOBILE_LINKS = [
  { href: "/", label: "Explore" },
  { href: "/swaps", label: "Swaps" },
  { href: "/chat", label: "Chat" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/saved", label: "Saved" },
  { href: "/profile", label: "Profile" },
  { href: "/settings", label: "Settings" },
];

export function TopNavbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/85 backdrop-blur-xl">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 md:hidden"
            aria-label="SkillSwap AI Home"
          >
            <BrandLogo sizeClass="h-8 w-8" priorityLabel="SkillSwap AI" />
            <span className="truncate text-sm font-extrabold tracking-tight text-[var(--text-main)]">
              SkillSwap AI
            </span>
          </Link>

          <p className="hidden truncate text-xs font-semibold tracking-wide text-[var(--text-muted)] md:block md:text-sm">
            {TAGLINE}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="flex gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] px-4 py-2 md:hidden"
      >
        {MOBILE_LINKS.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname?.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-purple-400/50 bg-purple-500/20 text-[var(--text-main)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
