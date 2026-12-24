"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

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

  return (
    <aside className="flex w-64 shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4">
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
  );
}
<Link href="/profile">My Profile</Link>
