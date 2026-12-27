"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const dockItems = [
  { label: "Matches", href: "/" },
  { label: "Chat", href: "/chat" },
  { label: "Swaps", href: "/swaps" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Saved", href: "/saved" },
  { label: "Profile", href: "/profile" },
  { label: "Settings", href: "/settings" },
];

export function FloatingDock() {
  const pathname = usePathname();

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3">
      <nav
        aria-label="Primary dock"
        className="pointer-events-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-cyan-300/25 bg-[#081226]/90 p-1.5 shadow-[0_20px_50px_rgba(2,6,23,0.75)] backdrop-blur-2xl"
      >
        {dockItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                pathname?.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-gradient-to-r from-cyan-400 to-sky-300 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
