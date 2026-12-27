"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/BrandLogo";

const TAGLINE = "Learn. Share. Grow Together.";

const navItems = [
  { label: "Explore Matches", href: "/", tag: "LIVE" },
  { label: "Chat Board", href: "/chat", tag: "P2P" },
  { label: "Swap Ledger", href: "/swaps", tag: "0% FEE" },
  { label: "AI Matchmaker", href: "/ai", tag: "NEURAL" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-slate-800/90 bg-[#060910] p-4 md:min-h-dvh md:w-72 md:border-b-0 md:border-r md:p-5">
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-800 bg-[#0a0f19] p-3.5">
          <div className="flex items-center gap-3">
            <BrandLogo sizeClass="h-11 w-11" priorityLabel="SkillSwap Ai" />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-sm font-extrabold tracking-tight text-white">
                  SkillSwap
                </span>
                <span className="rounded border border-slate-600/70 bg-slate-800 px-1.5 py-0.5 font-mono text-[9px] font-bold text-slate-200">
                  AI
                </span>
              </div>
              <p className="truncate text-[11px] text-slate-400">{TAGLINE}</p>
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            Command Deck
          </p>
          <nav className="flex gap-1.5 overflow-x-auto md:flex-col">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group flex shrink-0 items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                    active
                      ? "border-slate-400/50 bg-gradient-to-r from-slate-200/15 to-slate-800/40 text-white shadow-[inset_2px_0_0_0_#f8fafc]"
                      : "border-transparent text-slate-400 hover:border-slate-800 hover:bg-slate-900/70 hover:text-slate-100"
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[9px] ${
                      active
                        ? "bg-white text-slate-950"
                        : "bg-slate-900 text-slate-500 group-hover:text-slate-300"
                    }`}
                  >
                    {item.tag}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="mt-6 hidden rounded-2xl border border-slate-800/90 bg-[#090e17] p-4 md:block">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono uppercase tracking-wider text-slate-400">
            Escrow Pool
          </span>
          <span className="inline-flex items-center gap-1.5 font-mono text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            SYNCED
          </span>
        </div>
        <p className="mt-2 font-mono text-xl font-bold text-white">
          1,420 <span className="text-xs font-normal text-slate-400">CR</span>
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
          Zero-cash university barter enabled across 6 campuses.
        </p>
      </div>
    </aside>
  );
}
