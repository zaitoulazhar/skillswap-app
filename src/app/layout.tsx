import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { ThemeToggle } from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "SkillSwap Ai",
  description: "AI Skill-Swap & Freelance Hub",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="min-h-dvh w-full overflow-x-hidden bg-[var(--bg-main)] text-[var(--text-main)] antialiased">
        <div className="flex min-h-dvh w-full flex-col overflow-x-hidden md:flex-row">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col overflow-x-clip">
            <header className="flex items-center justify-end gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-main)] px-6 py-2.5">
              <ThemeToggle />
            </header>
            <main className="min-w-0 flex-1 overflow-y-auto bg-[var(--bg-main)] px-3 py-4 text-[var(--text-main)] sm:px-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
