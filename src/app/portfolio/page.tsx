"use client";

import { useEffect, useState, type FormEvent } from "react";

type PortfolioItem = {
  id: string;
  title: string;
  skill: string;
  url: string;
};

const PORTFOLIO_KEY = "skillswap_portfolio_v1";

function normalizeSafeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function readPortfolio(): PortfolioItem[] {
  try {
    const raw = window.localStorage.getItem(PORTFOLIO_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((entry): entry is Record<string, unknown> => Boolean(entry && typeof entry === "object"))
      .map((entry, idx) => ({
        id: typeof entry.id === "string" && entry.id ? entry.id : `pf-${idx}`,
        title: typeof entry.title === "string" ? entry.title : "Untitled Project",
        skill: typeof entry.skill === "string" && entry.skill.trim() ? entry.skill : "SkillSwap",
        url: typeof entry.url === "string" ? normalizeSafeUrl(entry.url) : "",
      }));
  } catch {
    return [];
  }
}

export default function PortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [title, setTitle] = useState("");
  const [skill, setSkill] = useState("");
  const [url, setUrl] = useState("");
  const [errorNote, setErrorNote] = useState("");

  useEffect(() => {
    const sync = () => setItems(readPortfolio());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("skillswap:portfolio-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("skillswap:portfolio-updated", sync);
    };
  }, []);

  const persist = (next: PortfolioItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(PORTFOLIO_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("skillswap:portfolio-updated"));
    } catch {
      // Ignore storage write errors
    }
  };

  const handleAdd = (e: FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorNote("Project title likhna zaroori hai.");
      return;
    }

    const safeUrl = normalizeSafeUrl(url);
    if (url.trim() && !safeUrl) {
      setErrorNote("Sirf valid http:// ya https:// link dein.");
      return;
    }

    const nextItem: PortfolioItem = {
      id: `pf-${Date.now()}`,
      title: cleanTitle,
      skill: skill.trim() || "SkillSwap",
      url: safeUrl,
    };

    persist([nextItem, ...items]);
    setTitle("");
    setSkill("");
    setUrl("");
    setErrorNote("");
  };

  const handleRemove = (id: string) => {
    persist(items.filter((item) => item.id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="aurora-card rounded-3xl p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
              Portfolio
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Apne projects aur proof-of-work add karein taake swap matches ko trust mile.
            </p>
          </div>
          <span className="rounded-full border border-purple-400/40 bg-purple-500/15 px-3.5 py-1.5 text-xs font-semibold text-purple-300">
            Created by Zaitoul Azhar
          </span>
        </div>

        <form onSubmit={handleAdd} className="mt-5 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            maxLength={80}
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errorNote) setErrorNote("");
            }}
            placeholder="Project title..."
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none"
          />
          <input
            type="text"
            maxLength={40}
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Skill (e.g. Next.js)"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none"
          />
          <input
            type="url"
            maxLength={300}
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              if (errorNote) setErrorNote("");
            }}
            placeholder="https://..."
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none"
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

      {items.length === 0 ? (
        <div className="aurora-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          Abhi koi portfolio item add nahi hua. Upar se apna pehla project add karein.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className="aurora-card flex items-start justify-between gap-4 rounded-2xl p-5"
            >
              <div className="min-w-0 space-y-1">
                <h2 className="truncate text-sm font-bold text-[var(--text-main)]">
                  {item.title}
                </h2>
                <span className="inline-block rounded-md border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 text-[10px] font-semibold text-purple-300">
                  {item.skill}
                </span>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate pt-1 text-xs text-sky-400 hover:underline"
                  >
                    {item.url}
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      )}

      <footer className="pt-2 text-center text-xs text-[var(--text-muted)]">
        SkillSwap AI · Built by <span className="font-semibold text-[var(--text-main)]">Zaitoul Azhar</span>
      </footer>
    </div>
  );
}
