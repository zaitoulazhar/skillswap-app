"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/", label: "Explore Matches", badge: "AI", icon: "✦" },
  { href: "/chat", label: "Chat Board", icon: "◈" },
  { href: "/swaps", label: "Swap Requests", icon: "⇄" },
  { href: "/portfolio", label: "My Portfolios", icon: "❖" },
  { href: "/saved", label: "Saved Students", icon: "★" },
  { href: "/profile", label: "My Profile", icon: "◉" },
  { href: "/settings", label: "Settings", icon: "⚙" },
];

const LOGO_SRC = "/skillswap-logo.jfif";
const TAGLINE = "Learn. Share. Grow Together.";

const DEFAULT_NAME = "Guest Swapper";
const DEFAULT_SUBTITLE = "Ready to swap skills";
const UNREAD_KEY = "skillswap_unread_chat_v1";

const PROFILE_KEYS = [
  "skillswap_profile",
  "skillswap_profile_v1",
  "skillswap_user",
  "profile_data",
  "user_profile",
  "displayName",
];

type SidebarProfile = {
  name: string;
  subtitle: string;
  avatarUrl?: string;
};

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GS";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatUnreadBadge(count: number): string | null {
  if (count <= 0) return null;
  if (count > 99) return "99+";
  return String(count);
}

function readUnreadCount(): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(UNREAD_KEY);
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function readSavedProfile(): SidebarProfile {
  if (typeof window === "undefined") {
    return { name: DEFAULT_NAME, subtitle: DEFAULT_SUBTITLE };
  }

  for (const key of PROFILE_KEYS) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;

      if (raw.trim().startsWith("{")) {
        const parsed = JSON.parse(raw) as Record<string, unknown>;
        const rawName =
          parsed.displayName ??
          parsed.display_name ??
          parsed.name ??
          parsed.fullName ??
          parsed.username;
        const rawBio = parsed.bio ?? parsed.offeringSkill;
        const rawAvatar =
          parsed.avatarUrl ?? parsed.avatar_url ?? parsed.photoUrl ?? parsed.photo;

        const name =
          typeof rawName === "string" && rawName.trim()
            ? rawName.trim()
            : DEFAULT_NAME;
        const subtitle =
          typeof rawBio === "string" && rawBio.trim()
            ? rawBio.trim()
            : DEFAULT_SUBTITLE;
        const avatarUrl =
          typeof rawAvatar === "string" && rawAvatar.trim()
            ? rawAvatar.trim()
            : undefined;

        return { name, subtitle, avatarUrl };
      }

      if (raw.trim()) {
        return { name: raw.trim(), subtitle: DEFAULT_SUBTITLE };
      }
    } catch {
      // Ignore malformed storage entries
    }
  }

  return { name: DEFAULT_NAME, subtitle: DEFAULT_SUBTITLE };
}

function BrandLogo({ sizeClass }: { sizeClass: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#09131d] shadow-md ${sizeClass}`}
    >
      {!failed ? (
        <img
          src={LOGO_SRC}
          alt="SkillSwap Ai logo"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="text-xs font-black text-white">S</span>
      )}
    </div>
  );
}

function ProfileAvatar({
  profile,
  initials,
  sizeClass,
  broken,
  onError,
}: {
  profile: SidebarProfile;
  initials: string;
  sizeClass: string;
  broken: boolean;
  onError: () => void;
}) {
  const showImage = Boolean(profile.avatarUrl) && !broken;

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#7c5cff]/30 to-[#38bdf8]/20 text-xs font-bold text-[#c4b5fd] ring-1 ring-white/10 ${sizeClass}`}
    >
      {showImage ? (
        <img
          src={profile.avatarUrl}
          alt={profile.name}
          onError={onError}
          className="h-full w-full object-cover"
        />
      ) : (
        initials
      )}
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState<SidebarProfile>({
    name: DEFAULT_NAME,
    subtitle: DEFAULT_SUBTITLE,
  });
  const [avatarBroken, setAvatarBroken] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname === "/chat") {
      try {
        window.localStorage.setItem(UNREAD_KEY, "0");
        window.dispatchEvent(new Event("skillswap:chat-unread-updated"));
      } catch {
        // Ignore storage errors
      }
    }

    const syncAll = () => {
      const nextProfile = readSavedProfile();
      setProfile(nextProfile);
      setAvatarBroken(false);
      setUnreadCount(pathname === "/chat" ? 0 : readUnreadCount());
    };

    syncAll();
    window.addEventListener("storage", syncAll);
    window.addEventListener("skillswap:profile-updated", syncAll);
    window.addEventListener("skillswap:chat-unread-updated", syncAll);

    return () => {
      window.removeEventListener("storage", syncAll);
      window.removeEventListener("skillswap:profile-updated", syncAll);
      window.removeEventListener("skillswap:chat-unread-updated", syncAll);
    };
  }, [pathname]);

  const initials = getInitials(profile.name);
  const chatBadge = formatUnreadBadge(unreadCount);

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <nav className="space-y-1.5">
      {navItems.map((item) => {
        const active = pathname === item.href;
        const badgeText = item.href === "/chat" ? chatBadge : item.badge;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
              active
                ? "bg-gradient-to-r from-[#7c5cff] to-[#5e3df5] text-white shadow-[0_8px_24px_-6px_rgba(124,92,255,0.75)]"
                : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`text-xs ${
                  active
                    ? "text-white"
                    : "text-[#a78bfa]/75 group-hover:text-[#a78bfa]"
                }`}
              >
                {item.icon}
              </span>
              <span>{item.label}</span>
            </div>

            {badgeText && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-wide ${
                  active
                    ? "bg-white/20 text-white"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[#a78bfa]"
                }`}
              >
                {badgeText}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-sidebar)]/90 px-4 py-3 backdrop-blur-xl md:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <BrandLogo sizeClass="h-8 w-8" />
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-none tracking-tight">
              SkillSwap Ai
            </span>
            <span className="mt-0.5 text-[10px] text-[var(--text-muted)]">
              {TAGLINE}
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-main)] active:scale-95"
        >
          <span>{mobileOpen ? "✕ Close" : "☰ Menu"}</span>
        </button>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <aside className="flex w-72 max-w-[85vw] flex-col justify-between overflow-y-auto border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-4 shadow-2xl">
            <div>
              <div className="mb-6 flex items-center justify-between px-1">
                <div className="flex items-center gap-2.5">
                  <BrandLogo sizeClass="h-8 w-8" />
                  <span className="text-base font-bold tracking-tight">
                    SkillSwap Ai
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-xs text-[var(--text-muted)]"
                >
                  ✕
                </button>
              </div>
              <NavLinks onNavigate={() => setMobileOpen(false)} />
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
              <div className="flex items-center gap-2.5">
                <ProfileAvatar
                  profile={profile}
                  initials={initials}
                  sizeClass="h-9 w-9"
                  broken={avatarBroken}
                  onError={() => setAvatarBroken(true)}
                />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-[var(--text-main)]">
                    {profile.name}
                  </p>
                  <p className="truncate text-[11px] text-emerald-400">
                    ● {profile.subtitle}
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <button
            type="button"
            aria-label="Close navigation"
            className="flex-1 bg-black/70 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
        </div>
      )}

      <aside className="hidden w-72 shrink-0 flex-col justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-sidebar)] p-5 md:flex">
        <div>
          <Link href="/" className="mb-8 flex items-center gap-3 px-1">
            <BrandLogo sizeClass="h-10 w-10" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-base font-bold tracking-tight">
                  SkillSwap
                </span>
                <span className="rounded-md bg-[var(--accent-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[#a78bfa]">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">{TAGLINE}</p>
            </div>
          </Link>

          <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]/70">
            Command Deck
          </p>
          <NavLinks />
        </div>

        <div className="space-y-3">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-gradient-to-b from-[var(--bg-card)] to-[var(--bg-main)] p-4">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-[var(--text-muted)]">
                AI Trust Score
              </span>
              <span className="font-bold text-emerald-400">99 / 100</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[96%] rounded-full bg-gradient-to-r from-[#7c5cff] to-emerald-400" />
            </div>

            <div className="mt-4 flex items-center gap-3 border-t border-white/5 pt-3">
              <ProfileAvatar
                profile={profile}
                initials={initials}
                sizeClass="h-9 w-9"
                broken={avatarBroken}
                onError={() => setAvatarBroken(true)}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-[var(--text-main)]">
                  {profile.name}
                </p>
                <p className="truncate text-[11px] text-emerald-400">
                  ● {profile.subtitle}
                </p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
