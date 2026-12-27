"use client";

import { useEffect, useState } from "react";

const PROFILE_KEYS = ["skillswap_profile", "skillswap_profile_v1"];

export function ProfileSetupCard() {
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [offeringSkill, setOfferingSkill] = useState("");
  const [lookingForSkill, setLookingForSkill] = useState("");
  const [availability, setAvailability] = useState("");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      for (const key of PROFILE_KEYS) {
        const raw = window.localStorage.getItem(key);
        if (!raw) continue;
        const data = JSON.parse(raw) as Record<string, unknown>;
        if (typeof data.displayName === "string") setDisplayName(data.displayName);
        if (typeof data.bio === "string") setBio(data.bio);
        if (typeof data.skills === "string") setSkills(data.skills);
        if (typeof data.offeringSkill === "string") setOfferingSkill(data.offeringSkill);
        if (typeof data.lookingForSkill === "string") setLookingForSkill(data.lookingForSkill);
        if (typeof data.availability === "string") setAvailability(data.availability);
        break;
      }
    } catch {
      // ignore invalid JSON
    }
  }, []);

  const persistProfile = (next: {
    displayName: string;
    bio: string;
    skills: string;
    offeringSkill: string;
    lookingForSkill: string;
    availability: string;
  }) => {
    try {
      const payload = JSON.stringify(next);
      for (const key of PROFILE_KEYS) {
        window.localStorage.setItem(key, payload);
      }
      window.dispatchEvent(new Event("skillswap:profile-updated"));
    } catch {
      // ignore storage errors
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    persistProfile({
      displayName: displayName.trim(),
      bio: bio.trim(),
      skills: skills.trim(),
      offeringSkill: offeringSkill.trim(),
      lookingForSkill: lookingForSkill.trim(),
      availability: availability.trim(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <form
      onSubmit={handleSave}
      className="space-y-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-[var(--text-main)]">
          Student Profile &amp; Swap Arrangement
        </h2>
        <p className="text-sm text-[var(--text-muted)]">
          Apna naam, bio, skills aur swap arrangement yahan mukammal karein.
        </p>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--text-main)]">
          Display Name
        </label>
        <input
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="Apna naam likhein (maslan Zaitool Azhar)"
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--text-main)]">
          Bio
        </label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Apne mutalliq likhein (maslan Graphic Designer, Canva aur Blogs)"
          className="w-full resize-y rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--text-main)]">
          Skills (comma se alag likhein)
        </label>
        <input
          type="text"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
          placeholder="maslan Canva Design, Blog Writing, Video Editing"
          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[var(--text-main)]">
            Offering Skill
          </label>
          <input
            type="text"
            value={offeringSkill}
            onChange={(e) => setOfferingSkill(e.target.value)}
            placeholder="Jo skill aap faraham kar sakte hain"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[var(--text-main)]">
            Looking For
          </label>
          <input
            type="text"
            value={lookingForSkill}
            onChange={(e) => setLookingForSkill(e.target.value)}
            placeholder="Jo skill aap seekhna chahte hain"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-[var(--text-main)]">
            Availability
          </label>
          <input
            type="text"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="maslan Weekends / Evening"
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-1">
        {saved && (
          <span className="text-sm font-medium text-[var(--accent)]">
            Profile mehfooz ho gayi hai.
          </span>
        )}
        <button
          type="submit"
          className="cursor-pointer rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          Save Profile
        </button>
      </div>
    </form>
  );
}
