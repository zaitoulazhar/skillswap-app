"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";

const TAGLINE = "Learn. Share. Grow Together.";

const navItems = [
  { label: "Explore Matches", href: "/", badge: "Live" },
  { label: "Chat Board", href: "/chat", badge: "DM" },
  { label: "Swaps", href: "/swaps", badge: "Queue" },
  { label: "Portfolio", href: "/portfolio", badge: "Work" },
  { label: "Saved", href: "/saved", badge: "List" },
  { label: "Profile", href: "/profile", badge: "ID" },
  { label: "Settings", href: "/settings", badge: "Prefs" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/95 p-4 backdrop-blur-xl md:min-h-dvh md:w-72 md:border-b-0 md:border-r md:p-5">
      <div className="space-y-6">
        <div className="aurora-card flex items-center gap-3 rounded-2xl p-3.5">
          <BrandLogo sizeClass="h-11 w-11" priorityLabel="SkillSwap Ai" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold text-[var(--text-main)]">
                SkillSwap
              </span>
              <span className="rounded-md bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-200">
                AI
              </span>
            </div>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {TAGLINE}
            </p>
          </div>
        </div>

        <nav className="flex gap-1.5 overflow-x-auto md:flex-col">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname?.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border border-purple-400/45 bg-gradient-to-r from-purple-600/25 to-sky-500/15 text-white shadow-[inset_3px_0_0_0_#a855f7]"
                    : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`ml-3 hidden rounded-md px-1.5 py-0.5 text-[10px] md:inline ${
                    active
                      ? "bg-purple-400 font-bold text-slate-950"
                      : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                  }`}
                >
                  {item.badge}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
    </aside>
  );
}
