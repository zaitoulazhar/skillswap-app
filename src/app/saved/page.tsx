"use client";

import { useEffect, useState, type FormEvent } from "react";

type SavedEntry = {
  id: string;
  label: string;
  tag: string;
};

const SAVED_KEY = "skillswap_saved_v1";

export default function SavedPage() {
  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const [label, setLabel] = useState("");
  const [tag, setTag] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SAVED_KEY);
      if (raw) {
        setEntries(JSON.parse(raw) as SavedEntry[]);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const persist = (next: SavedEntry[]) => {
    setEntries(next);
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("skillswap:saved-updated"));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const clean = label.trim();
    if (!clean) return;

    const nextEntry: SavedEntry = {
      id: `saved-${Date.now()}`,
      label: clean,
      tag: tag.trim() || "Match",
    };

    persist([nextEntry, ...entries]);
    setLabel("");
    setTag("");
  };

  const handleDelete = (id: string) => {
    persist(entries.filter((entry) => entry.id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="aurora-card rounded-3xl p-6 md:p-8">
        <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
          Saved
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Pasandida peers, skills ya swap notes ko yahan bookmark karke rakhein.
        </p>

        <form onSubmit={handleAdd} className="mt-5 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Naam, skill ya note add karein..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Tag (e.g. Figma)"
            className="sm:w-44 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="submit"
            className="btn-aurora-primary rounded-xl bg-gradient-to-r from-purple-500 to-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-105"
          >
            Add
          </button>
        </form>
      </section>

      {entries.length === 0 ? (
        <div className="aurora-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          Saved list abhi khali hai. Upar se koi item add karein.
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="aurora-card flex items-center justify-between gap-3 rounded-2xl p-4"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[var(--text-main)]">
                  {entry.label}
                </p>
                <span className="mt-1 inline-block rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                  {entry.tag}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(entry.id)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
