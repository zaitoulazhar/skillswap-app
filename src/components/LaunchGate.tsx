"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

const STORAGE_KEY = "skillswap_splash_seen_v6";

export function LaunchGate() {
  const [visible, setVisible] = useState(true);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let shouldSkip = false;
    try {
      shouldSkip = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      shouldSkip = false;
    }

    if (shouldSkip) {
      setVisible(false);
      return;
    }

    const leaveTimer = window.setTimeout(() => {
      setLeaving(true);
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors
      }
    }, 1350);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1750);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#07080b] px-6 transition-all duration-400 ease-out ${
        leaving
          ? "pointer-events-none scale-[1.03] opacity-0"
          : "scale-100 opacity-100"
      }`}
    >
      <div className="platinum-card flex w-full max-w-sm flex-col items-center rounded-3xl p-8 text-center">
        <div className="rounded-2xl border border-white/15 bg-black/50 p-2">
          <BrandLogo sizeClass="h-24 w-24" priorityLabel="SkillSwap Ai" />
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight text-white">
          SkillSwap AI
        </h1>
        <p className="mt-1 text-xs tracking-wide text-zinc-400">
          Learn. Share. Grow Together.
        </p>
        <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <div className="splash-bar h-full w-full rounded-full bg-gradient-to-r from-zinc-400 via-white to-emerald-400" />
        </div>
      </div>

      <style jsx>{`
        .splash-bar {
          transform: scaleX(0);
          transform-origin: left center;
          animation: barFill 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes barFill {
          0% {
            transform: scaleX(0);
          }
          100% {
            transform: scaleX(1);
          }
        }
      `}</style>
    </div>
  );
}
