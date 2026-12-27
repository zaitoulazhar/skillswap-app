import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LaunchGate } from "@/components/LaunchGate";
import { CursorAura } from "@/components/CursorAura";

export const metadata: Metadata = {
  title: "SkillSwap AI — Sovereign Skill Exchange",
  description: "Learn. Share. Grow Together.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="bg-titanium-grid min-h-dvh w-full overflow-x-hidden text-[var(--text-main)] antialiased selection:bg-white/20">
        <LaunchGate />
        <CursorAura />

        <div className="relative z-[2] flex min-h-dvh w-full flex-col overflow-x-hidden md:flex-row">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-800/90 bg-[#04060a]/85 px-4 py-3 backdrop-blur-xl md:px-8">
              <div className="flex items-center gap-3 overflow-x-auto">
                <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[11px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  LIVE
                </span>
                <span className="hidden font-mono text-[11px] text-slate-400 lg:inline">
                  FIGMA/NEXT +14% • ML/TS +21% • SEO/PY +9%
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden rounded-lg border border-slate-800 bg-[#0a0f19] px-3 py-1 font-mono text-xs text-slate-200 sm:inline-flex">
                  ⚡ 1,420 CR
                </span>
                <ThemeToggle />
              </div>
            </header>

            <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
