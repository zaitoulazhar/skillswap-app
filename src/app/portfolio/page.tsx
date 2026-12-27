"use client";

import { useEffect, useState, type FormEvent } from "react";

type PortfolioItem = {
  id: string;
  title: string;
  skill: string;
  url: string;
};

const PORTFOLIO_KEY = "skillswap_portfolio_v1";

export default function PortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [title, setTitle] = useState("");
  const [skill, setSkill] = useState("");
  const [url, setUrl] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(PORTFOLIO_KEY);
      if (raw) {
        setItems(JSON.parse(raw) as PortfolioItem[]);
      }
    } catch {
      // Ignore storage read errors
    }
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
    if (!cleanTitle) return;

    const nextItem: PortfolioItem = {
      id: `pf-${Date.now()}`,
      title: cleanTitle,
      skill: skill.trim() || "SkillSwap",
      url: url.trim() || "#",
    };

    persist([nextItem, ...items]);
    setTitle("");
    setSkill("");
    setUrl("");
  };

  const handleRemove = (id: string) => {
    persist(items.filter((item) => item.id !== id));
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="aurora-card rounded-3xl p-6 md:p-8">
        <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
          Portfolio
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Apne projects aur proof-of-work add karein taake swap matches ko trust mile.
        </p>

        <form onSubmit={handleAdd} className="mt-5 grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project title..."
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Skill (e.g. Next.js)"
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
          />
          <input
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="submit"
            className="btn-aurora-primary rounded-xl bg-gradient-to-r from-purple-500 to-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-105"
          >
            Add
          </button>
        </form>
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
                <span className="inline-block rounded-md border border-purple-400/35 bg-purple-500/15 px-2 py-0.5 text-[10px] font-semibold text-purple-200">
                  {item.skill}
                </span>
                {item.url !== "#" && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate pt-1 text-xs text-sky-300 hover:underline"
                  >
                    {item.url}
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleRemove(item.id)}
                className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                Remove
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
