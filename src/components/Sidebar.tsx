"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

const TAGLINE = "Learn. Share. Grow Together.";
const PROFILE_KEY = "skillswap_profile_v1";
const SETTINGS_KEY = "skillswap_settings_v1";

const navItems = [
  { label: "Explore Matches", href: "/", badge: "Live" },
  { label: "Chat Board", href: "/chat", badge: "DM" },
  { label: "Swaps", href: "/swaps", badge: "Queue" },
  { label: "Portfolio", href: "/portfolio", badge: "Work" },
  { label: "Saved", href: "/saved", badge: "List" },
  { label: "Profile", href: "/profile", badge: "ID" },
  { label: "Settings", href: "/settings", badge: "Prefs" },
];

type ProfileState = {
  name: string;
  bio: string;
  skill: string;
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

export function Sidebar() {
  const pathname = usePathname();
  const [isOnline, setIsOnline] = useState(true);
  const [profile, setProfile] = useState<ProfileState>({
    name: "My Profile",
    bio: "Building & swapping skills.",
    skill: "Next.js & AI",
  });

  useEffect(() => {
    const syncProfile = () => {
      try {
        const raw = window.localStorage.getItem(PROFILE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<ProfileState>;
        setProfile({
          name: parsed.name?.trim() || "My Profile",
          bio: parsed.bio?.trim() || "Building & swapping skills.",
          skill: parsed.skill?.trim() || "Next.js & AI",
          avatarUrl: parsed.avatarUrl,
        });
      } catch {
        // Ignore storage errors
      }
    };

    const syncSettings = () => {
      try {
        const raw = window.localStorage.getItem(SETTINGS_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as { showOnlineStatus?: boolean };
        if (typeof parsed.showOnlineStatus === "boolean") {
          setIsOnline(parsed.showOnlineStatus);
        }
      } catch {
        // Ignore storage errors
      }
    };

    syncProfile();
    syncSettings();

    window.addEventListener("storage", syncProfile);
    window.addEventListener("storage", syncSettings);
    window.addEventListener("skillswap:profile-updated", syncProfile);
    window.addEventListener("skillswap:settings-updated", syncSettings);

    return () => {
      window.removeEventListener("storage", syncProfile);
      window.removeEventListener("storage", syncSettings);
      window.removeEventListener("skillswap:profile-updated", syncProfile);
      window.removeEventListener("skillswap:settings-updated", syncSettings);
    };
  }, []);

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/95 p-4 backdrop-blur-xl md:min-h-dvh md:w-72 md:border-b-0 md:border-r md:p-5">
      <div className="space-y-6">
        <div className="aurora-card flex items-center gap-3 rounded-2xl p-3.5">
          <BrandLogo sizeClass="h-11 w-11" priorityLabel="SkillSwap Ai" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-bold text-[var(--text-main)]">
                SkillSwap
              </span>
              <span className="rounded-md bg-purple-500/20 px-1.5 py-0.5 text-[10px] font-bold text-purple-200">
                AI
              </span>
            </div>
            <p className="truncate text-[11px] text-[var(--text-muted)]">
              {TAGLINE}
            </p>
          </div>
        </div>

        <nav className="flex gap-1.5 overflow-x-auto md:flex-col">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname?.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  active
                    ? "border border-purple-400/45 bg-gradient-to-r from-purple-600/25 to-sky-500/15 text-white shadow-[inset_3px_0_0_0_#a855f7]"
                    : "border border-transparent text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
                }`}
              >
                <span>{item.label}</span>
                <span
                  className={`ml-3 hidden rounded-md px-1.5 py-0.5 text-[10px] md:inline ${
                    active
                      ? "bg-purple-400 font-bold text-slate-950"
                      : "bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                  }`}
                >
                  {item.badge}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <Link
        href="/profile"
        className="aurora-card mt-6 hidden flex-col gap-2.5 rounded-2xl p-4 transition hover:border-purple-400/55 md:flex"
      >
        <div className="flex items-center gap-3">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/50 bg-purple-500/20 text-sm font-extrabold text-purple-100">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{getInitials(profile.name)}</span>
            )}
            {isOnline && (
              <span
                aria-label="Active status"
                className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[var(--bg-card)] bg-emerald-400 shadow-[0_0_10px_#34d399]"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[var(--text-main)]">
              {profile.name}
            </p>
            <span className="mt-0.5 inline-block rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
              {profile.skill}
            </span>
          </div>
        </div>
        <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
          {profile.bio}
        </p>
      </Link>
    </aside>
  );
}
