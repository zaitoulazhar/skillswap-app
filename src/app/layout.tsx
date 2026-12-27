import type { Metadata } from "next";
import "./globals.css";
import { TopNavbar } from "@/components/TopNavbar";
import { FloatingDock } from "@/components/FloatingDock";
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
      <body className="bg-midnight-orbit min-h-dvh w-full overflow-x-hidden pb-24 text-[var(--text-main)] antialiased selection:bg-cyan-400/25">
        <LaunchGate />
        <CursorAura />

        <div className="relative z-[2] flex min-h-dvh w-full flex-col">
          <TopNavbar />

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 md:px-8 md:py-8">
            {children}
          </main>
        </div>

        <FloatingDock />
      </body>
    </html>
  );
}
