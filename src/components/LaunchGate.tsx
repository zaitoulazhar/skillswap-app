"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

const TAGLINE = "Learn. Share. Grow Together.";

export function LaunchGate() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 650);
    const hideTimer = window.setTimeout(() => setVisible(false), 1050);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`bg-obsidian-aurora fixed inset-0 z-50 flex flex-col items-center justify-center transition-opacity duration-300 ${
        fading ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <div className="aurora-card flex flex-col items-center gap-4 rounded-3xl border border-purple-400/40 px-10 py-8 text-center">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-purple-400/45 bg-purple-500/15 shadow-[0_0_40px_rgba(168,85,247,0.35)]">
          <BrandLogo sizeClass="h-12 w-12" priorityLabel="SkillSwap Ai" />
        </div>

        <div className="space-y-1">
          <p className="text-lg font-extrabold tracking-tight text-[var(--text-main)]">
            SkillSwap AI
          </p>
          <p className="text-xs font-medium text-[var(--text-muted)]">
            {TAGLINE}
          </p>
        </div>

        <div className="h-1.5 w-40 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
          <div className="h-full w-full animate-pulse rounded-full bg-gradient-to-r from-purple-500 to-sky-400" />
        </div>
      </div>
    </div>
  );
}
