import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { TopNavbar } from "@/components/TopNavbar";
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
      <body className="bg-obsidian-aurora min-h-dvh w-full overflow-x-hidden text-[var(--text-main)] antialiased selection:bg-purple-500/30">
        <LaunchGate />
        <CursorAura />

        <div className="relative z-[2] flex min-h-dvh w-full flex-col overflow-x-hidden md:flex-row">
          <Sidebar />

          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <TopNavbar />

            <main className="mx-auto w-full max-w-7xl min-w-0 flex-1 px-4 py-6 md:px-8 md:py-8">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
