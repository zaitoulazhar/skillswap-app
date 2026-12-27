import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LaunchGate } from "@/components/LaunchGate";
import { CursorAura } from "@/components/CursorAura";

export const metadata: Metadata = {
  title: "SkillSwap Ai",
  description: "Peer-to-peer skill exchange.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="bg-neural-grid min-h-dvh w-full overflow-x-hidden bg-[var(--bg-main)] text-[var(--text-main)] antialiased selection:bg-[var(--accent)]/30">
        <LaunchGate />
        <CursorAura />

        <div className="relative z-[2] flex min-h-dvh w-full flex-col overflow-x-hidden md:flex-row">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/80 px-4 py-3 backdrop-blur-xl md:px-8">
              <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live
              </span>

              <div className="flex items-center gap-3">
                <span className="hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs text-[var(--text-muted)] sm:inline-flex">
                  ⚡ 1,420 Credits
                </span>
                <ThemeToggle />
              </div>
            </header>

            <main className="card-compact mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
