import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LaunchGate } from "@/components/LaunchGate";
import { CursorAura } from "@/components/CursorAura";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "SkillSwap AI",
  description: "Learn. Share. Grow Together.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="bg-noir-atelier min-h-dvh w-full overflow-x-hidden text-[var(--text-main)] antialiased selection:bg-white/20">
        <LaunchGate />
        <CursorAura />

        <div className="relative z-[2] flex min-h-dvh w-full flex-col overflow-x-hidden md:flex-row">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/10 bg-[#050608]/85 px-4 py-3 backdrop-blur-xl md:px-8">
              <div className="flex items-center gap-3">
                <Link
                  href="/"
                  className="flex items-center gap-2.5 text-sm font-semibold text-white md:hidden"
                >
                  <BrandLogo sizeClass="h-7 w-7" priorityLabel="SkillSwap Ai" />
                  <span>SkillSwap AI</span>
                </Link>
                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
                <span className="hidden text-xs text-zinc-400 sm:inline">
                  Learn. Share. Grow Together.
                </span>
              </div>

              <div className="flex items-center gap-3">
                <ThemeToggle />
                <Link
                  href="/profile"
                  aria-label="Open profile"
                  className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-white/25 bg-white/[0.09] text-xs font-bold text-white transition hover:border-white/45"
                >
                  <span>HS</span>
                  <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-[#050608] bg-emerald-400" />
                </Link>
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
