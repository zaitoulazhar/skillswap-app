"use client";

import { useEffect, useState, type FormEvent } from "react";

type SavedEntry = {
  id: string;
  label: string;
  tag: string;
};

const SAVED_KEY = "skillswap_saved_v1";

function readSavedEntries(): SavedEntry[] {
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          Boolean(item && typeof item === "object")
      )
      .map((item, idx) => ({
        id: typeof item.id === "string" && item.id ? item.id : `saved-${idx}`,
        label: typeof item.label === "string" ? item.label : "Saved Item",
        tag:
          typeof item.tag === "string" && item.tag.trim() ? item.tag : "Match",
      }));
  } catch {
    return [];
  }
}

export default function SavedPage() {
  const [entries, setEntries] = useState<SavedEntry[]>([]);
  const [label, setLabel] = useState("");
  const [tag, setTag] = useState("");
  const [errorNote, setErrorNote] = useState("");

  useEffect(() => {
    const sync = () => setEntries(readSavedEntries());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("skillswap:saved-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("skillswap:saved-updated", sync);
    };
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
    if (!clean) {
      setErrorNote("Naam, skill ya note likhna zaroori hai.");
      return;
    }

    const nextEntry: SavedEntry = {
      id: `saved-${Date.now()}`,
      label: clean,
      tag: tag.trim() || "Match",
    };

    persist([nextEntry, ...entries]);
    setLabel("");
    setTag("");
    setErrorNote("");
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
            maxLength={90}
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              if (errorNote) setErrorNote("");
            }}
            placeholder="Naam, skill ya note add karein..."
            className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none"
          />
          <input
            type="text"
            maxLength={32}
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Tag (e.g. Figma)"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none sm:w-44"
          />
          <button
            type="submit"
            className="btn-aurora-primary rounded-xl px-5 py-2.5 text-xs font-bold transition hover:brightness-105"
          >
            Add
          </button>
        </form>

        {errorNote && (
          <p className="mt-2.5 text-xs font-semibold text-rose-400">
            {errorNote}
          </p>
        )}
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
                <span className="mt-1 inline-block rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-400">
                  {entry.tag}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(entry.id)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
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
