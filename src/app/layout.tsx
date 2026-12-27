import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LaunchGate } from "@/components/LaunchGate";
import { CursorAura } from "@/components/CursorAura";

export const metadata: Metadata = {
  title: "SkillSwap AI",
  description: "Learn. Share. Grow Together.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="bg-luxury-mesh min-h-dvh w-full overflow-x-hidden text-[var(--text-main)] antialiased selection:bg-sky-400/25">
        <LaunchGate />
        <CursorAura />

        <div className="relative z-[2] flex min-h-dvh w-full flex-col overflow-x-hidden md:flex-row">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#06080d]/80 px-4 py-3 backdrop-blur-xl md:px-8">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
                <span className="hidden text-xs text-slate-400 sm:inline">
                  Learn. Share. Grow Together.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-200 sm:inline-flex">
                  ⚡ 1,420 Credits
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
