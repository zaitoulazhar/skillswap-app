import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LaunchGate } from "@/components/LaunchGate";
import { CursorAura } from "@/components/CursorAura";

export const metadata: Metadata = {
  title: "SkillSwap Ai — Neural Peer-to-Peer Skill Exchange",
  description:
    "Trade high-demand skills, co-build real startups, and verify your portfolio with AI matchmaking.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="bg-neural-grid min-h-dvh w-full overflow-x-hidden bg-[var(--bg-main)] text-[var(--text-main)] antialiased selection:bg-[var(--accent)]/30">
        <LaunchGate />
        <CursorAura />

        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-96 bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(124,92,255,0.25),transparent)]"
        />

        <div className="relative z-[2] flex min-h-dvh w-full flex-col overflow-x-hidden md:flex-row">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/75 px-4 py-3 backdrop-blur-xl md:px-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Neural Match Engine • Live
                </span>
                <span className="hidden text-xs text-[var(--text-muted)] lg:inline">
                  $0 Commission • Verified University Network
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-[11px] font-medium text-[var(--text-muted)] sm:flex">
                  <span className="text-[#a78bfa]">⚡</span>
                  <span>1,420 Skill Credits</span>
                </div>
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
