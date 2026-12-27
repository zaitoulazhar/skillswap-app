"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

const STORAGE_KEY = "skillswap_splash_seen_v5";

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
    }, 1450);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1900);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#04060a] px-6 transition-all duration-500 ease-out ${
        leaving
          ? "pointer-events-none scale-[1.03] opacity-0"
          : "scale-100 opacity-100"
      }`}
    >
      <div className="pointer-events-none absolute h-96 w-96 rounded-full bg-slate-300/10 blur-3xl" />

      <div className="relative w-full max-w-sm rounded-3xl border border-slate-700/70 bg-[#080c14]/95 p-8 text-center shadow-[0_0_90px_-20px_rgba(226,232,240,0.25)]">
        <div className="mx-auto flex w-fit items-center justify-center rounded-2xl border border-slate-500/40 bg-slate-950 p-2">
          <BrandLogo sizeClass="h-24 w-24" priorityLabel="SkillSwap Ai" />
        </div>

        <div className="mt-6 space-y-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-slate-400">
            SYS.BOOT // P2P EXCHANGE
          </p>
          <h1 className="text-2xl font-black tracking-tight text-white">
            SkillSwap <span className="text-slate-300">AI</span>
          </h1>
          <p className="text-xs font-medium tracking-wide text-slate-400">
            Learn. Share. Grow Together.
          </p>
        </div>

        <div className="mt-7 space-y-2 text-left">
          <div className="flex justify-between font-mono text-[10px] text-slate-400">
            <span>VERIFYING GRAPH</span>
            <span className="text-emerald-400">99.4%</span>
          </div>
          <div className="h-1 w-full overflow-hidden rounded-full bg-slate-800">
            <div className="boot-bar h-full w-full rounded-full bg-gradient-to-r from-slate-400 via-white to-emerald-400" />
          </div>
        </div>
      </div>

      <style jsx>{`
        .boot-bar {
          transform: scaleX(0);
          transform-origin: left center;
          animation: bootFill 1.45s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes bootFill {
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
