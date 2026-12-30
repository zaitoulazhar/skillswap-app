import { AiAssistantWidget } from "@/components/AiAssistantWidget";
import { AuroraCursor } from "@/components/AuroraCursor";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { LaunchGate } from "@/components/LaunchGate";
import { Sidebar } from "@/components/Sidebar";
import { TopNavbar } from "@/components/TopNavbar";

export const metadata: Metadata = {
  title: "SkillSwap AI — Learn. Share. Grow Together.",
  description:
    "Peer-to-peer skill exchange platform with live profiles, swaps, direct messaging, and OpenRouter AI assistance. Built by Zaitoul Azhar.",
  authors: [{ name: "Zaitoul Azhar" }],
  creator: "Zaitoul Azhar",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-obsidian-aurora min-h-dvh overflow-x-hidden text-[var(--text-main)] antialiased">
        <LaunchGate />
        <AuroraCursor />
        <div className="flex min-h-dvh">
          <div className="hidden md:sticky md:top-0 md:block md:h-dvh">
            <Sidebar />
          </div>
          <div className="flex min-w-0 flex-1 flex-col">
            <TopNavbar />
            <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
            <footer className="border-t border-[var(--border-subtle)] px-4 py-4 text-center text-xs text-[var(--text-muted)] sm:px-6 lg:px-8">
              SkillSwap AI · Built by{" "}
              <span className="font-semibold text-[var(--text-main)]">
                Zaitoul Azhar
              </span>
            </footer>
          </div>
        </div>
        <AiAssistantWidget />
      </body>
    </html>
  );
}
