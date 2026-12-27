"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";

type ProfileState = {
  name: string;
  bio: string;
  skill: string;
  offeringSkill?: string;
  offeringCustom?: string;
  avatarUrl?: string;
};

type SettingsState = {
  showOnlineStatus: boolean;
};

const PROFILE_KEY = "skillswap_profile_v1";
const SETTINGS_KEY = "skillswap_settings_v1";

const DEFAULT_PROFILE: ProfileState = {
  name: "My Profile",
  bio: "Building & swapping skills.",
  skill: "Next.js & React",
  avatarUrl: "",
};

const NAV_ITEMS = [
  { href: "/", label: "Explore", icon: "✦" },
  { href: "/swaps", label: "Swaps", icon: "⇄" },
  { href: "/chat", label: "Chat Board", icon: "💬" },
  { href: "/portfolio", label: "Portfolio", icon: "◈" },
  { href: "/saved", label: "Saved", icon: "★" },
  { href: "/profile", label: "Profile", icon: "◉" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

function readProfile(): ProfileState {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<ProfileState>;
    const resolvedSkill =
      parsed.offeringSkill === "Others"
        ? parsed.offeringCustom?.trim() || parsed.skill || DEFAULT_PROFILE.skill
        : parsed.offeringSkill?.trim() || parsed.skill || DEFAULT_PROFILE.skill;

    return {
      name: parsed.name?.trim() || DEFAULT_PROFILE.name,
      bio: parsed.bio?.trim() || DEFAULT_PROFILE.bio,
      skill: resolvedSkill,
      avatarUrl: parsed.avatarUrl || "",
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function readOnlineStatus(): boolean {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as Partial<SettingsState>;
    return parsed.showOnlineStatus ?? true;
  } catch {
    return true;
  }
}

export function Sidebar() {
  const pathname = usePathname();
  const [profile, setProfile] = useState<ProfileState>(DEFAULT_PROFILE);
  const [showOnline, setShowOnline] = useState(true);

  useEffect(() => {
    const sync = () => {
      setProfile(readProfile());
      setShowOnline(readOnlineStatus());
    };

    sync();
    window.addEventListener("skillswap:profile-updated", sync);
    window.addEventListener("skillswap:settings-updated", sync);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("skillswap:profile-updated", sync);
      window.removeEventListener("skillswap:settings-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "SP";

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-card)]/95 p-4 backdrop-blur-xl">
      <div className="space-y-5">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-2xl border border-purple-400/25 bg-[var(--bg-elevated)] px-3 py-2.5 transition hover:border-purple-400/50"
        >
          <BrandLogo sizeClass="h-9 w-9" priorityLabel="SkillSwap AI" />
          <div className="min-w-0">
            <p className="truncate text-sm font-extrabold tracking-tight text-[var(--text-main)]">
              SkillSwap AI
            </p>
            <p className="truncate text-[10px] text-[var(--text-muted)]">
              Obsidian Aurora
            </p>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                  active
                    ? "border-purple-400/45 bg-gradient-to-r from-purple-500/20 to-sky-400/15 text-[var(--text-main)] shadow-[0_0_24px_-10px_rgba(168,85,247,0.8)]"
                    : "border-transparent text-[var(--text-muted)] hover:border-[var(--border-subtle)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
                }`}
              >
                <span className="w-4 text-center text-xs text-sky-300">
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <Link
        href="/profile"
        className="mt-4 block rounded-2xl border border-purple-400/30 bg-[var(--bg-elevated)] p-3.5 transition hover:border-sky-400/50"
      >
        <div className="flex items-center gap-3">
          <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/50 bg-purple-500/20 text-xs font-extrabold text-purple-100">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
            {showOnline && (
              <span
                aria-label="Online"
                className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[var(--bg-elevated)] bg-emerald-400"
              />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-[var(--text-main)]">
              {profile.name}
            </p>
            <p className="truncate text-[11px] font-semibold text-sky-300">
              {profile.skill}
            </p>
          </div>
        </div>
        <p className="mt-2.5 line-clamp-2 text-[11px] leading-relaxed text-[var(--text-muted)]">
          {profile.bio}
        </p>
      </Link>
    </aside>
  );
}
