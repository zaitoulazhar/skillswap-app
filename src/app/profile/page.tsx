"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";

type ProfilePayload = {
  name: string;
  bio: string;
  skill: string;
  offeringSkill: string;
  offeringCustom: string;
  seekingSkill: string;
  seekingCustom: string;
  avatarUrl: string;
};

const PROFILE_KEY = "skillswap_profile_v1";
const MAX_AVATAR_BYTES = 1.5 * 1024 * 1024; // 1.5 MB safe limit for localStorage

const SKILL_OPTIONS = [
  "Next.js & React",
  "TypeScript",
  "UI/UX & Figma",
  "Python & AI",
  "Node.js & APIs",
  "Tailwind CSS",
  "Others",
];

const DEFAULT_PROFILE: ProfilePayload = {
  name: "My Profile",
  bio: "Building & swapping skills.",
  skill: "Next.js & React",
  offeringSkill: "Next.js & React",
  offeringCustom: "",
  seekingSkill: "UI/UX & Figma",
  seekingCustom: "",
  avatarUrl: "",
};

function readStoredProfile(): ProfilePayload {
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<ProfilePayload>;
    return {
      name: parsed.name ?? DEFAULT_PROFILE.name,
      bio: parsed.bio ?? DEFAULT_PROFILE.bio,
      skill: parsed.skill ?? DEFAULT_PROFILE.skill,
      offeringSkill: parsed.offeringSkill ?? DEFAULT_PROFILE.offeringSkill,
      offeringCustom: parsed.offeringCustom ?? "",
      seekingSkill: parsed.seekingSkill ?? DEFAULT_PROFILE.seekingSkill,
      seekingCustom: parsed.seekingCustom ?? "",
      avatarUrl: parsed.avatarUrl ?? "",
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export default function ProfilePage() {
  const [form, setForm] = useState<ProfilePayload>(DEFAULT_PROFILE);
  const [statusMsg, setStatusMsg] = useState<{
    text: string;
    isError?: boolean;
  } | null>(null);

  useEffect(() => {
    setForm(readStoredProfile());
  }, []);

  const showStatus = (text: string, isError = false) => {
    setStatusMsg({ text, isError });
    window.setTimeout(() => setStatusMsg(null), 2600);
  };

  const handleAvatarChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_AVATAR_BYTES) {
      showStatus("Image 1.5MB se chhoti select karein.", true);
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setForm((prev) => ({ ...prev, avatarUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const resolvedOffering =
      form.offeringSkill === "Others"
        ? form.offeringCustom.trim() || "Custom Skill"
        : form.offeringSkill;

    const payload: ProfilePayload = {
      ...form,
      name: form.name.trim() || DEFAULT_PROFILE.name,
      bio: form.bio.trim() || DEFAULT_PROFILE.bio,
      skill: resolvedOffering,
    };

    setForm(payload);

    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(payload));
      window.dispatchEvent(new Event("skillswap:profile-updated"));
      showStatus("Profile saved aur sidebar update ho gaya.");
    } catch {
      showStatus("Storage full ho gayi hai — chhoti DP try karein.", true);
    }
  };

  const initials =
    form.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "SP";

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="aurora-card rounded-3xl p-6 md:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-purple-400/45 bg-purple-500/20 text-xl font-extrabold text-purple-100">
            {form.avatarUrl ? (
              <img
                src={form.avatarUrl}
                alt={form.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <span>{initials}</span>
            )}
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
              Profile Settings
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Apna DP, bio, aur offering/seeking skills update karein — sidebar turant sync hoga.
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-main)] transition hover:border-purple-400/50">
                <span>Upload DP</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
              </label>

              {form.avatarUrl && (
                <button
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, avatarUrl: "" }))
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition hover:text-rose-300"
                >
                  Remove DP
                </button>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                Display Name
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Apna naam likhein"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] focus:border-purple-400 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                Bio
              </label>
              <input
                type="text"
                value={form.bio}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, bio: e.target.value }))
                }
                placeholder="Short bio..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] focus:border-purple-400 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                Offering Skill
              </label>
              <select
                value={form.offeringSkill}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    offeringSkill: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] focus:border-purple-400 focus:outline-none"
              >
                {SKILL_OPTIONS.map((opt) => (
                  <option
                    key={opt}
                    value={opt}
                    className="bg-[var(--bg-card)] text-[var(--text-main)]"
                  >
                    {opt}
                  </option>
                ))}
              </select>

              {form.offeringSkill === "Others" && (
                <input
                  type="text"
                  value={form.offeringCustom}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      offeringCustom: e.target.value,
                    }))
                  }
                  placeholder="Apni offering skill type karein..."
                  className="w-full rounded-xl border border-purple-400/45 bg-[var(--bg-main)] px-4 py-2.5 text-sm text-[var(--text-main)] focus:border-sky-400 focus:outline-none"
                />
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-muted)]">
                Seeking Skill
              </label>
              <select
                value={form.seekingSkill}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    seekingSkill: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] focus:border-purple-400 focus:outline-none"
              >
                {SKILL_OPTIONS.map((opt) => (
                  <option
                    key={opt}
                    value={opt}
                    className="bg-[var(--bg-card)] text-[var(--text-main)]"
                  >
                    {opt}
                  </option>
                ))}
              </select>

              {form.seekingSkill === "Others" && (
                <input
                  type="text"
                  value={form.seekingCustom}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      seekingCustom: e.target.value,
                    }))
                  }
                  placeholder="Jo skill seekhni hai woh type karein..."
                  className="w-full rounded-xl border border-purple-400/45 bg-[var(--bg-main)] px-4 py-2.5 text-sm text-[var(--text-main)] focus:border-sky-400 focus:outline-none"
                />
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <span
              className={`text-xs font-semibold ${
                statusMsg?.isError ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {statusMsg?.text ?? ""}
            </span>
            <button
              type="submit"
              className="btn-aurora-primary rounded-xl px-6 py-2.5 text-xs font-bold transition hover:brightness-105"
            >
              Save Profile
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
