"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Explore Matches" },
  { href: "/chat", label: "Chat Board" },
  { href: "/swaps", label: "Swap Requests" },
  { href: "/portfolio", label: "My Portfolios" },
  { href: "/saved", label: "Saved Students" },
  { href: "/profile", label: "My Profile" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)] px-4 py-3 md:hidden">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--accent)]" />
          <span className="text-base font-bold">SkillSwap Ai</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-sm font-medium"
        >
          {mobileOpen ? "Close" : "Menu"}
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <aside className="flex w-72 max-w-[85vw] flex-col justify-between overflow-y-auto border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4">
            <div>
              <div className="mb-6 flex items-center justify-between px-2">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[var(--accent)]" />
                  <span className="text-lg font-bold tracking-tight">SkillSwap Ai</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-md px-2 py-1 text-xs text-[var(--text-muted)]"
                >
                  ✕
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                        active
                          ? "bg-[var(--accent)] text-white"
                          : "text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--text-main)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
            </div>
            <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <div className="px-1 text-xs text-[var(--text-muted)]">
                Zain Ahmed • Pro Swapper
              </div>
            </div>
          </aside>
          <button
            type="button"
            aria-label="Close menu"
            className="flex-1 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4 md:flex">
        <div>
          <div className="mb-6 flex items-center gap-2 px-2">
            <span className="h-3 w-3 rounded-full bg-[var(--accent)]" />
            <span className="text-lg font-bold tracking-tight">SkillSwap Ai</span>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-[var(--accent)] text-white"
                      : "text-[var(--text-muted)] hover:bg-[var(--accent-soft)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[var(--border-subtle)] pt-4">
          <div className="px-1 text-xs text-[var(--text-muted)]">
            Zain Ahmed • Pro Swapper
          </div>
        </div>
      </aside>
    </>
  );
}
