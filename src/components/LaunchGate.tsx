"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "skillswap_entered_v1";

export function LaunchGate() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try {
      const entered = window.sessionStorage.getItem(STORAGE_KEY);
      if (!entered) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const enterSite = () => {
    setLeaving(true);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Ignore storage errors
    }
    window.setTimeout(() => {
      setVisible(false);
      setLeaving(false);
    }, 360);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#05060a]/95 px-5 backdrop-blur-2xl transition-all duration-300 ${
        leaving ? "scale-105 opacity-0" : "scale-100 opacity-100"
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#7c5cff]/25 blur-3xl"
      />

      <div className="relative flex max-w-md flex-col items-center text-center">
        <button
          type="button"
          onClick={enterSite}
          aria-label="Enter SkillSwap Ai"
          className="group relative flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#7c5cff] via-[#6344f5] to-[#38bdf8] shadow-[0_0_70px_-8px_rgba(124,92,255,0.9)] transition duration-300 hover:scale-105 active:scale-95"
        >
          <span className="text-5xl font-black tracking-tighter text-white">
            S
          </span>
          <span className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/30" />
        </button>

        <div className="mt-7 space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] font-semibold text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            SkillSwap Ai • Neural Exchange
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            Trade Skills. Ship Startups.
          </h1>

          <p className="text-sm leading-relaxed text-[#8e9ab4]">
            Verified university builders ke saath zero-cash skill bartering aur AI matchmaking.
          </p>
        </div>

        <button
          type="button"
          onClick={enterSite}
          className="mt-7 inline-flex items-center gap-2 rounded-2xl border border-[#7c5cff]/40 bg-[#10131e] px-5 py-2.5 text-xs font-semibold text-[#c4b5fd] transition hover:border-[#7c5cff] hover:text-white"
        >
          <span>Logo ya yahan click kar ke enter karein</span>
          <span>→</span>
        </button>
      </div>
    </div>
  );
}
