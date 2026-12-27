"use client";

import { useEffect, useRef, useState } from "react";

type StoredProfile = {
  displayName?: string;
  bio?: string;
  skills?: string;
  offeringSkill?: string;
  lookingFor?: string;
  availability?: string;
  avatarUrl?: string;
};

const KEYS = ["skillswap_profile", "skillswap_profile_v1"] as const;

const BIO_OPTIONS = [
  "Graphic Designer — Canva, Photoshop aur Blogs",
  "Frontend Developer — React aur Next.js",
  "UI/UX Designer — Figma aur Wireframes",
  "Video Editor — Premiere Pro aur Reels",
  "AI & Python Student — Automation aur Models",
  "Content Writer & SEO — Articles aur Copy",
  "Others",
] as const;

const SKILL_OPTIONS = [
  "Graphic Design",
  "UI/UX & Figma",
  "Next.js & React",
  "Node.js",
  "Python & AI",
  "Video Editing",
  "SEO & Copywriting",
  "Flutter",
  "Canva & Blog Writing",
  "Others",
] as const;

function readProfile(): StoredProfile {
  if (typeof window === "undefined") return {};
  try {
    for (const key of KEYS) {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      return JSON.parse(raw) as StoredProfile;
    }
  } catch {
    // Ignore storage read errors
  }
  return {};
}

function DropdownWithOthers({
  label,
  value,
  onChange,
  options,
  placeholder,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  options: readonly string[];
  placeholder: string;
  multiline?: boolean;
}) {
  const isPreset = options.includes(value);
  const [mode, setMode] = useState<"preset" | "others">(
    value && !isPreset ? "others" : "preset"
  );

  useEffect(() => {
    if (value && !options.includes(value)) {
      setMode("others");
    } else if (!value) {
      setMode("preset");
    }
  }, [value, options]);

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-[var(--text-main)]">
        {label}
      </label>
      <select
        value={mode === "others" ? "Others" : isPreset ? value : ""}
        onChange={(e) => {
          const picked = e.target.value;
          if (picked === "Others") {
            setMode("others");
            if (isPreset) onChange("");
          } else {
            setMode("preset");
            onChange(picked);
          }
        }}
        className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
      >
        <option value="">Option chunein</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>

      {mode === "others" &&
        (multiline ? (
          <textarea
            rows={3}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
          />
        ))}
    </div>
  );
}

export function ProfileSetupCard() {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [offeringSkill, setOfferingSkill] = useState("");
  const [lookingFor, setLookingFor] = useState("");
  const [availability, setAvailability] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const p = readProfile();
    setDisplayName(p.displayName ?? "");
    setBio(p.bio ?? "");
    setSkills(p.skills ?? "");
    setOfferingSkill(p.offeringSkill ?? "");
    setLookingFor(p.lookingFor ?? "");
    setAvailability(p.availability ?? "");
    setAvatarUrl(p.avatarUrl ?? "");
  }, []);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: StoredProfile = {
      displayName: displayName.trim(),
      bio: bio.trim(),
      skills: skills.trim(),
      offeringSkill: offeringSkill.trim(),
      lookingFor: lookingFor.trim(),
      availability: availability.trim(),
      avatarUrl,
    };
    try {
      for (const key of KEYS) {
        window.localStorage.setItem(key, JSON.stringify(payload));
      }
      window.dispatchEvent(new Event("skillswap:profile-updated"));
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5"
    >
      <div>
        <h2 className="text-lg font-bold text-[var(--text-main)]">
          Student Profile & Swap Arrangement
        </h2>
        <p className="text-xs text-[var(--text-muted)]">
          Apna naam, photo, bio aur skills yahan mukammal karein.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Profile photo"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">No Photo</span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90"
          >
            Gallery se Photo Lagayein
          </button>
          {avatarUrl && (
            <button
              type="button"
              onClick={() => setAvatarUrl("")}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              Remove
            </button>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-main)]">
          Display Name
        </label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Apna naam likhein (maslan Zaitool Azhar)"
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
      </div>

      <DropdownWithOthers
        label="Bio"
        value={bio}
        onChange={setBio}
        options={BIO_OPTIONS}
        placeholder="Apna bio yahan likhein"
        multiline
      />

      <DropdownWithOthers
        label="Skills"
        value={skills}
        onChange={setSkills}
        options={SKILL_OPTIONS}
        placeholder="Apni skill yahan likhein"
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <DropdownWithOthers
          label="Offering Skill"
          value={offeringSkill}
          onChange={setOfferingSkill}
          options={SKILL_OPTIONS}
          placeholder="Jo skill aap faraham kar sakte hain"
        />
        <DropdownWithOthers
          label="Looking For"
          value={lookingFor}
          onChange={setLookingFor}
          options={SKILL_OPTIONS}
          placeholder="Jo skill aap seekhna chahte hain"
        />
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--text-main)]">
            Availability
          </label>
          <input
            type="text"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="maslan Weekends / Evening"
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {savedNotice && (
          <span className="text-xs font-medium text-emerald-400">
            Profile save ho gayi hai.
          </span>
        )}
        <button
          type="submit"
          className="rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          Save Profile
        </button>
      </div>
    </form>
  );
}
