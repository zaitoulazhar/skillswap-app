"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";

const PROFILE_KEY = "skillswap_profile_v1";
const TAGLINE = "Learn. Share. Grow Together.";

type ProfileState = {
  name: string;
  avatarUrl?: string;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ME";
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function TopNavbar() {
  const [profile, setProfile] = useState<ProfileState>({ name: "My Profile" });

  useEffect(() => {
    const syncProfile = () => {
      try {
        const raw = window.localStorage.getItem(PROFILE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as ProfileState;
        if (parsed?.name?.trim()) {
          setProfile({ name: parsed.name.trim(), avatarUrl: parsed.avatarUrl });
        }
      } catch {
        // Ignore storage errors
      }
    };

    syncProfile();
    window.addEventListener("storage", syncProfile);
    window.addEventListener("skillswap:profile-updated", syncProfile);
    return () => {
      window.removeEventListener("storage", syncProfile);
      window.removeEventListener("skillswap:profile-updated", syncProfile);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <Link href="/" className="flex items-center gap-3">
          <BrandLogo sizeClass="h-10 w-10" priorityLabel="SkillSwap Ai" />
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight text-[var(--text-main)]">
                SkillSwap
              </span>
              <span className="rounded-md bg-amber-300/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                AI
              </span>
            </div>
            <p className="hidden text-[11px] text-[var(--text-muted)] sm:block">
              {TAGLINE}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200 md:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
            Orbit Live
          </span>
          <ThemeToggle />
          <Link
            href="/profile"
            className="flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-1 pl-1.5 pr-3 transition hover:border-cyan-400/50"
          >
            <span className="relative flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-cyan-400/20 text-[11px] font-bold text-cyan-200">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                getInitials(profile.name)
              )}
              <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-[var(--bg-elevated)] bg-emerald-400" />
            </span>
            <span className="hidden max-w-28 truncate text-xs font-semibold text-[var(--text-main)] sm:inline">
              {profile.name}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
