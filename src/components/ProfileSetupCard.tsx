"use client";

import { useEffect, useState } from "react";

export function ProfileSetupCard() {
  const [displayName, setDisplayName] = useState("Guest Swapper");
  const [bio, setBio] = useState("Pro Swapper — UI/UX aur AI workflows.");
  const [skills, setSkills] = useState("Next.js, UI/UX, Roman Urdu Copy");
  const [offeringSkill, setOfferingSkill] = useState("Figma & UI Design");
  const [lookingForSkill, setLookingForSkill] = useState("Python Automation");
  const [availability, setAvailability] = useState("Weekends / Evening");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem("skillswap_profile");
      if (!raw) return;
      const data = JSON.parse(raw);
      if (data.displayName) setDisplayName(data.displayName);
      if (data.bio) setBio(data.bio);
      if (data.skills) setSkills(data.skills);
      if (data.offeringSkill) setOfferingSkill(data.offeringSkill);
      if (data.lookingForSkill) setLookingForSkill(data.lookingForSkill);
      if (data.availability) setAvailability(data.availability);
    } catch {
      // ignore invalid JSON
    }
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      window.localStorage.setItem(
        "skillswap_profile",
        JSON.stringify({
          displayName,
          bio,
          skills,
          offeringSkill,
          lookingForSkill,
          availability,
        })
      );
      window.dispatchEvent(new Event("skillswap:profile-updated"));
    } catch {
      // ignore storage errors
    }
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
          Apna naam, bio, skills aur swap arrangement yahan set karo.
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
          className="w-full resize-y rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
        />
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-medium text-[var(--text-main)]">
          Skills (comma se alag karo)
        </label>
        <input
          type="text"
          value={skills}
          onChange={(e) => setSkills(e.target.value)}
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
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none transition focus:border-[var(--accent)]"
          />
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-1">
        {saved && (
          <span className="text-sm font-medium text-[var(--accent)]">
            Profile save ho gayi.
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
