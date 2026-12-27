"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";

const TAGLINE = "Learn. Share. Grow Together.";

const navItems = [
  { label: "Explore Matches", href: "/" },
  { label: "Chat Board", href: "/chat" },
  { label: "Swaps", href: "/swaps" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Saved", href: "/saved" },
  { label: "Profile", href: "/profile" },
  { label: "Settings", href: "/settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-white/10 bg-[#07090f]/95 p-4 backdrop-blur-xl md:min-h-dvh md:w-72 md:border-b-0 md:border-r md:p-5">
      <div className="space-y-6">
        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
          <BrandLogo sizeClass="h-11 w-11" priorityLabel="SkillSwap Ai" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold tracking-tight text-white">
                SkillSwap
              </span>
              <span className="rounded-md border border-white/15 bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-slate-200">
                AI
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-400">{TAGLINE}</p>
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
                className={`shrink-0 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border border-white/15 bg-white/[0.09] text-white shadow-sm"
                    : "border border-transparent text-slate-400 hover:border-white/10 hover:bg-white/[0.04] hover:text-slate-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="mt-6 hidden rounded-2xl border border-white/10 bg-white/[0.02] p-4 md:block">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Credits Balance</span>
          <span className="inline-flex items-center gap-1.5 text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Active
          </span>
        </div>
        <p className="mt-1.5 text-xl font-bold tracking-tight text-white">
          1,420
        </p>
        <p className="mt-1 text-[11px] text-slate-500">
          Verified peer-to-peer skill network.
        </p>
      </div>
    </aside>
  );
}
