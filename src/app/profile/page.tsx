"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

const PROFILE_KEY = "skillswap_profile_v1";

const SKILL_OPTIONS = [
  "Figma & UI/UX",
  "Next.js & React",
  "TypeScript",
  "Node.js & APIs",
  "Python & AI/ML",
  "Flutter / Mobile",
  "Video Editing",
  "SEO & Copywriting",
  "Others",
] as const;

type ProfileData = {
  name: string;
  offeringSkill: string;
  offeringCustom: string;
  seekingSkill: string;
  seekingCustom: string;
  skill: string;
  bio: string;
  avatarUrl?: string;
};

const DEFAULT_PROFILE: ProfileData = {
  name: "My Profile",
  offeringSkill: "Next.js & React",
  offeringCustom: "",
  seekingSkill: "Figma & UI/UX",
  seekingCustom: "",
  skill: "Next.js & React",
  bio: "Building & swapping skills.",
  avatarUrl: "",
};

function resolveSkill(option: string, custom: string, fallback: string) {
  if (option === "Others") {
    return custom.trim() || fallback;
  }
  return option.trim() || fallback;
}

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileData>(DEFAULT_PROFILE);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROFILE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<ProfileData>;

      const existingOffering = parsed.offeringSkill || parsed.skill || "Next.js & React";
      const isKnownOffering = (SKILL_OPTIONS as readonly string[]).includes(existingOffering);

      const existingSeeking = parsed.seekingSkill || "Figma & UI/UX";
      const isKnownSeeking = (SKILL_OPTIONS as readonly string[]).includes(existingSeeking);

      setForm({
        name: parsed.name ?? DEFAULT_PROFILE.name,
        offeringSkill: isKnownOffering ? existingOffering : "Others",
        offeringCustom: isKnownOffering ? (parsed.offeringCustom ?? "") : existingOffering,
        seekingSkill: isKnownSeeking ? existingSeeking : "Others",
        seekingCustom: isKnownSeeking ? (parsed.seekingCustom ?? "") : existingSeeking,
        skill: parsed.skill ?? (isKnownOffering ? existingOffering : DEFAULT_PROFILE.skill),
        bio: parsed.bio ?? DEFAULT_PROFILE.bio,
        avatarUrl: parsed.avatarUrl ?? "",
      });
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setForm((prev) => ({ ...prev, avatarUrl: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const finalOffering = resolveSkill(
      form.offeringSkill,
      form.offeringCustom,
      "Next.js & React"
    );
    const finalSeeking = resolveSkill(
      form.seekingSkill,
      form.seekingCustom,
      "Figma & UI/UX"
    );

    const clean: ProfileData = {
      name: form.name.trim() || "My Profile",
      offeringSkill: form.offeringSkill,
      offeringCustom: form.offeringCustom.trim(),
      seekingSkill: form.seekingSkill,
      seekingCustom: form.seekingCustom.trim(),
      skill: finalOffering,
      bio: form.bio.trim() || "Building & swapping skills.",
      avatarUrl: form.avatarUrl || "",
    };

    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
      window.dispatchEvent(new Event("skillswap:profile-updated"));
    } catch {
      // Ignore storage errors
    }

    setForm(clean);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <form
        onSubmit={handleSubmit}
        className="aurora-card space-y-5 rounded-3xl p-6 md:p-8"
      >
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
            Profile &amp; DP
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Apni offering aur seeking skills select karein — list mein na ho to Others
            chun kar khud likh dein.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-purple-400/50 bg-purple-500/20 text-base font-bold text-purple-100">
            {form.avatarUrl ? (
              <img
                src={form.avatarUrl}
                alt={form.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{form.name.slice(0, 2).toUpperCase()}</span>
            )}
          </div>
          <label className="cursor-pointer rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs font-semibold text-[var(--text-main)] hover:border-purple-400/50">
            DP Upload Karein
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </label>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text-muted)]">
            Full Name
          </label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[var(--text-muted)]">
              Offering Skill (Jo aap sikha sakte hain)
            </label>
            <select
              value={form.offeringSkill}
              onChange={(e) =>
                setForm((p) => ({ ...p, offeringSkill: e.target.value }))
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)]"
            >
              {SKILL_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {form.offeringSkill === "Others" && (
              <input
                type="text"
                value={form.offeringCustom}
                onChange={(e) =>
                  setForm((p) => ({ ...p, offeringCustom: e.target.value }))
                }
                placeholder="Apni offering skill likhein..."
                className="mt-2 w-full rounded-xl border border-purple-400/40 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)]"
              />
            )}
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-[var(--text-muted)]">
              Seeking Skill (Jo aap seekhna chahte hain)
            </label>
            <select
              value={form.seekingSkill}
              onChange={(e) =>
                setForm((p) => ({ ...p, seekingSkill: e.target.value }))
              }
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)]"
            >
              {SKILL_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {form.seekingSkill === "Others" && (
              <input
                type="text"
                value={form.seekingCustom}
                onChange={(e) =>
                  setForm((p) => ({ ...p, seekingCustom: e.target.value }))
                }
                placeholder="Apni seeking skill likhein..."
                className="mt-2 w-full rounded-xl border border-purple-400/40 bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)]"
              />
            )}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text-muted)]">
            Bio
          </label>
          <textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)]"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="btn-aurora-primary rounded-xl bg-gradient-to-r from-purple-500 to-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-105"
          >
            Save Profile
          </button>
          {saved && (
            <span className="text-xs font-semibold text-emerald-400">
              Profile save ho gayi ✓
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
