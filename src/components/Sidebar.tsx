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
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-white/10 bg-[#07080b]/95 p-4 backdrop-blur-xl md:min-h-dvh md:w-72 md:border-b-0 md:border-r md:p-5">
      <div className="space-y-6">
        <div className="atelier-card flex items-center gap-3 rounded-2xl p-3.5">
          <BrandLogo sizeClass="h-11 w-11" priorityLabel="SkillSwap Ai" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-tight text-white">
                SkillSwap
              </span>
              <span className="rounded-md border border-white/20 bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-100">
                AI
              </span>
            </div>
            <p className="truncate text-[11px] text-zinc-400">{TAGLINE}</p>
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
                    ? "border border-white/25 bg-white/[0.12] text-white shadow-[0_0_24px_-10px_rgba(255,255,255,0.45)]"
                    : "border border-transparent text-zinc-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-zinc-100"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`ml-3 hidden rounded-md px-1.5 py-0.5 text-[10px] md:inline ${
                    active
                      ? "bg-white font-semibold text-zinc-950"
                      : "bg-white/[0.05] text-zinc-500 group-hover:text-zinc-300"
                  }`}
                >
                  {item.badge}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <Link
        href="/profile"
        className="atelier-card mt-6 hidden items-center gap-3 rounded-2xl p-3.5 transition hover:border-white/30 md:flex"
      >
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white/[0.09] text-xs font-bold text-white">
          <span>HS</span>
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#07080b] bg-emerald-400" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            My Profile
          </p>
          <p className="truncate text-[11px] text-zinc-400">
            Verified Member
          </p>
        </div>
      </Link>
    </aside>
  );
}
