"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Explore Matches", badge: "AI", icon: "✦" },
  { href: "/chat", label: "Chat Board", badge: "3", icon: "◈" },
  { href: "/swaps", label: "Swap Requests", icon: "⇄" },
  { href: "/portfolio", label: "My Portfolios", icon: "❖" },
  { href: "/saved", label: "Saved Students", icon: "★" },
  { href: "/profile", label: "My Profile", icon: "◉" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="space-y-1.5">
      {navItems.map((item) => {
        const active = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
              active
                ? "bg-gradient-to-r from-[#7c5cff] to-[#5e3df5] text-white shadow-[0_8px_24px_-6px_rgba(124,92,255,0.75)]"
                : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`text-xs ${
                  active ? "text-white" : "text-[#a78bfa]/75 group-hover:text-[#a78bfa]"
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </div>

            {item.badge && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
                  active
                    ? "bg-white/20 text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[#a78bfa]"
                }`}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c5cff] via-[#6344f5] to-[#38bdf8] text-xs font-black text-white shadow-md">
            S
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-none tracking-tight">
              SkillSwap Ai
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
              Neural Exchange
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-main)] active:scale-95"
        >
          <span>{mobileOpen ? "✕ Close" : "☰ Menu"}</span>
        </button>
      </div>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <aside className="flex w-72 max-w-[85vw] flex-col justify-between overflow-y-auto border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4 shadow-2xl">
            <div>
              <div className="mb-6 flex items-center justify-between px-1">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#7c5cff] to-[#38bdf8] text-xs font-black text-white">
                    S
                  </div>
                  <span className="text-base font-bold tracking-tight">SkillSwap Ai</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)]"
                >
                  ✕
                </button>
              </div>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-bold text-[#a78bfa]">
                  ZA
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--text-main)]">
                    Zain Ahmed
                  </p>
                  <p className="truncate text-[11px] text-emerald-400">
                    ● Pro Swapper • 4.9★
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <button
            type="button"
            aria-label="Close navigation"
            className="flex-1 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-5 md:flex">
        <div>
          <Link href="/" className="mb-8 flex items-center gap-3 px-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c5cff] via-[#6344f5] to-[#38bdf8] text-sm font-black text-white shadow-[0_10px_28px_-4px_rgba(124,92,255,0.65)]">
              S
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight">SkillSwap</span>
                <span className="rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[#a78bfa]">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">Peer Skill Network</p>
            </div>
          </Link>

          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]/70">
            Command Deck
          </p>
          <NavLinks />
        </div>

        <div className="space-y-3">
          {/* Reputation & Trust Score Card */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-b from-[var(--bg-card)] to-[var(--bg-main)] p-4">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--text-muted)]">AI Trust Score</span>
              <span className="font-bold text-emerald-400">99 / 100</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[96%] rounded-full bg-gradient-to-r from-[#7c5cff] to-emerald-400" />
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-white/5 pt-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7c5cff]/30 to-[#38bdf8]/20 text-xs font-bold text-[#c4b5fd] ring-1 ring-white/10">
                ZA
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--text-main)]">
                  Zain Ahmed
                </p>
                <p className="truncate text-[11px] text-emerald-400">
                  ● Pro Swapper • 4.9★
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
