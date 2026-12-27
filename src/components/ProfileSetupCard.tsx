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

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-main)]">Bio</label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Apne mutalliq likhein (maslan Graphic Designer, Canva aur Blogs)"
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-[var(--text-main)]">
          Skills (comma se alag likhein)
        </label>
        <input
          type="text"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="maslan Canva Design, Blog Writing, Video Editing"
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <input
          type="text"
          value={offeringSkill}
          onChange={(e) => setOfferingSkill(e.target.value)}
          placeholder="Jo skill aap faraham kar sakte hain"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
        <input
          type="text"
          value={lookingFor}
          onChange={(e) => setLookingFor(e.target.value)}
          placeholder="Jo skill aap seekhna chahte hain"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
        <input
          type="text"
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
          placeholder="maslan Weekends / Evening"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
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
