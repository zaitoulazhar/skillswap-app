"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

const PROFILE_KEY = "skillswap_profile_v1";

type ProfileData = {
  name: string;
  skill: string;
  bio: string;
  avatarUrl?: string;
};

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileData>({
    name: "My Profile",
    skill: "Next.js & AI",
    bio: "Building & swapping skills.",
    avatarUrl: "",
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PROFILE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<ProfileData>;
      setForm({
        name: parsed.name ?? "My Profile",
        skill: parsed.skill ?? "Next.js & AI",
        bio: parsed.bio ?? "Building & swapping skills.",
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
    const clean: ProfileData = {
      name: form.name.trim() || "My Profile",
      skill: form.skill.trim() || "Next.js & AI",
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
      <form onSubmit={handleSubmit} className="aurora-card space-y-5 rounded-3xl p-6 md:p-8">
        <div>
          <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
            Profile &amp; DP
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Yahan se apna naam, skill, bio aur DP update karein — sidebar mein turant sync hoga.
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

        <div className="space-y-2">
          <label className="text-xs font-semibold text-[var(--text-muted)]">
            Primary Skill
          </label>
          <input
            type="text"
            value={form.skill}
            onChange={(e) => setForm((p) => ({ ...p, skill: e.target.value }))}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)]"
          />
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
            className="rounded-xl bg-gradient-to-r from-purple-500 to-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-105"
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
