"use client";

import { useState } from "react";

const LOGO_SRC = "/skillswap-logo.jfif";

export function BrandLogo({
  sizeClass = "h-10 w-10",
  priorityLabel = "SkillSwap Logo",
}: {
  sizeClass?: string;
  priorityLabel?: string;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#071421] shadow-[0_8px_24px_-6px_rgba(15,23,42,0.85)] ring-1 ring-white/10 ${sizeClass}`}
    >
      {!failed ? (
        <img
          src={LOGO_SRC}
          alt={priorityLabel}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      ) : (
        <svg
          viewBox="0 0 100 100"
          className="h-4/5 w-4/5"
          role="img"
          aria-label={priorityLabel}
        >
          <defs>
            <linearGradient id="skillswapMetal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="50%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#e2e8f0" />
            </linearGradient>
          </defs>
          <polygon
            points="50,8 86,29 86,71 50,92 14,71 14,29"
            fill="none"
            stroke="url(#skillswapMetal)"
            strokeWidth="8"
            strokeLinejoin="round"
          />
          <path
            d="M68 34 H41 L64 56 L38 74 H66"
            fill="none"
            stroke="url(#skillswapMetal)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
