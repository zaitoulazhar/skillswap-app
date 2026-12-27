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
  if (parts.length === 0) return "SS";
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function TopNavbar() {
  const [profile, setProfile] = useState<ProfileState>({ name: "Founder Profile" });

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
    <header className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 md:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2.5 md:hidden">
            <BrandLogo sizeClass="h-8 w-8" priorityLabel="SkillSwap Ai" />
            <span className="text-sm font-bold text-[var(--text-main)]">
              SkillSwap AI
            </span>
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/35 bg-purple-500/15 px-3 py-1 text-xs font-semibold text-purple-200">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Shark Tank Ready
          </span>
          <span className="hidden text-xs text-[var(--text-muted)] sm:inline">
            {TAGLINE}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Link
            href="/profile"
            aria-label="Open profile"
            className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-purple-400/45 bg-purple-500/20 text-xs font-bold text-purple-100 transition hover:border-sky-400"
          >
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{getInitials(profile.name)}</span>
            )}
            <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-[var(--bg-main)] bg-emerald-400" />
          </Link>
        </div>
      </div>
    </header>
  );
}
