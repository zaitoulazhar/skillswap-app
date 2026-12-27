"use client";

import { useState } from "react";

type PortfolioItem = {
  id: string;
  title: string;
  skill: string;
  summary: string;
};

export default function PortfolioPage() {
  const [title, setTitle] = useState("");
  const [skill, setSkill] = useState("");
  const [summary, setSummary] = useState("");
  const [items, setItems] = useState<PortfolioItem[]>([]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setItems((prev) => [
      {
        id: `${Date.now()}`,
        title: title.trim(),
        skill: skill.trim() || "General Skill",
        summary: summary.trim(),
      },
      ...prev,
    ]);
    setTitle("");
    setSkill("");
    setSummary("");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-main)]">
          My Portfolios
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Apne skills, samples aur projects yahan add karein.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="grid gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:grid-cols-3"
      >
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Project / Sample title"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
        <input
          type="text"
          value={skill}
          onChange={(e) => setSkill(e.target.value)}
          placeholder="Skill tag"
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
        <div className="flex gap-2 sm:col-span-3">
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short description yahan likhein"
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
          />
          <button
            type="submit"
            className="rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Add
          </button>
        </div>
      </form>

      {items.length > 0 && (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[var(--text-main)]">
                  {item.title}
                </h2>
                <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-xs text-[#c4b5fd]">
                  {item.skill}
                </span>
              </div>
              {item.summary && (
                <p className="mt-1.5 text-xs text-[var(--text-muted)]">
                  {item.summary}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
