"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BrandLogo } from "@/components/BrandLogo";

const PROFILE_KEY = "skillswap_profile_v1";
const TAGLINE = "Learn. Share. Grow Together.";

type ProfileState = {
  name: string;
  skill?: string;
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
  const [profile, setProfile] = useState<ProfileState>({
    name: "My Profile",
    skill: "Next.js & AI",
  });

  useEffect(() => {
    const syncProfile = () => {
      try {
        const raw = window.localStorage.getItem(PROFILE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as ProfileState;
        setProfile({
          name: parsed?.name?.trim() || "My Profile",
          skill: parsed?.skill?.trim() || "Next.js & AI",
          avatarUrl: parsed?.avatarUrl,
        });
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
          <span className="hidden text-xs font-medium text-[var(--text-muted)] sm:inline">
            {TAGLINE}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <ThemeToggle />

          <Link
            href="/profile"
            aria-label="Open profile"
            className="flex items-center gap-2.5 rounded-full border border-purple-400/35 bg-[var(--bg-elevated)] py-1 pl-1.5 pr-3 transition hover:border-purple-400/70"
          >
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/50 bg-purple-500/20 text-xs font-bold text-purple-100">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span>{getInitials(profile.name)}</span>
              )}
              <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border border-[var(--bg-elevated)] bg-emerald-400" />
            </span>

            <span className="hidden min-w-0 text-left leading-tight sm:block">
              <span className="block max-w-28 truncate text-xs font-bold text-[var(--text-main)]">
                {profile.name}
              </span>
              <span className="block max-w-28 truncate text-[10px] text-sky-300">
                {profile.skill}
              </span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}
