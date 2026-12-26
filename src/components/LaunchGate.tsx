"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "skillswap_splash_seen_v2";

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
    }, 1250);

    const hideTimer = window.setTimeout(() => {
      setVisible(false);
    }, 1650);

    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#05060a] px-5 transition-all duration-400 ease-out ${
        leaving ? "scale-105 opacity-0 pointer-events-none" : "scale-100 opacity-100"
      }`}
    >
      <div className="pointer-events-none absolute h-80 w-80 rounded-full bg-[#7c5cff]/25 blur-3xl" />

      <div className="relative flex max-w-md flex-col items-center text-center">
        <div className="relative flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#7c5cff] via-[#6344f5] to-[#38bdf8] shadow-[0_0_75px_-8px_rgba(124,92,255,0.9)]">
          <span className="text-5xl font-black tracking-tighter text-white">
            S
          </span>
          <span className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-white/30" />
        </div>

        <div className="mt-7 space-y-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
            SkillSwap Ai
          </h1>
          <p className="text-sm leading-relaxed text-[#8e9ab4]">
            Neural peer-to-peer skill exchange for university builders.
          </p>
        </div>

        <div className="mt-6 h-1 w-40 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full animate-pulse rounded-full bg-gradient-to-r from-[#7c5cff] to-emerald-400" />
        </div>
      </div>
    </div>
  );
}
