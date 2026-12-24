"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type PortfolioItem = {
  id: string;
  title: string;
  skill: string;
  summary: string;
  sample_url?: string;
};

const STORAGE_KEY = "skillswap_portfolio_v1";

const DEFAULT_ITEMS: PortfolioItem[] = [
  {
    id: "p-1",
    title: "Social Media Post Pack",
    skill: "Graphic Design",
    summary: "Roman Urdu aur English tech posts ke liye clean dark templates.",
    sample_url: "https://example.com",
  },
  {
    id: "p-2",
    title: "Voice Chat Board UI",
    skill: "Next.js",
    summary: "Live Supabase messaging aur Web Speech API voice input.",
  },
];

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export default function PortfolioPage() {
  const [items, setItems] = useState<PortfolioItem[]>(DEFAULT_ITEMS);
  const [title, setTitle] = useState("");
  const [skill, setSkill] = useState("");
  const [summary, setSummary] = useState("");
  const [sampleUrl, setSampleUrl] = useState("");
  const [statusMsg, setStatusMsg] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase.from("portfolios").select("*");
        if (active && !error && data && data.length > 0) {
          setItems(data as PortfolioItem[]);
          return;
        }
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (active && raw) setItems(JSON.parse(raw) as PortfolioItem[]);
      } catch {
        // ignore
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !skill.trim()) return;

    const newItem: PortfolioItem = {
      id: `p-${Date.now()}`,
      title: title.trim(),
      skill: skill.trim(),
      summary: summary.trim() || "Skill sample project.",
      sample_url: sampleUrl.trim() || undefined,
    };

    const next = [newItem, ...items];
    setItems(next);
    setTitle("");
    setSkill("");
    setSummary("");
    setSampleUrl("");
    setStatusMsg("Portfolio item add ho gaya.");

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("portfolios").insert(newItem);
    }
  }

  async function handleDelete(id: string) {
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("portfolios").delete().eq("id", id);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-main)]">My Portfolios</h1>
          <p className="text-sm text-[var(--text-muted)]">
            Apne skills, samples aur projects yahan add karo.
          </p>
        </div>

        <form
          onSubmit={handleAdd}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 grid gap-3 md:grid-cols-2"
        >
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Project / Sample title"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <input
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Skill tag (e.g. Design, React, Video)"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <input
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Short description"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <input
            value={sampleUrl}
            onChange={(e) => setSampleUrl(e.target.value)}
            placeholder="Sample link (optional)"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
          <div className="md:col-span-2 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[var(--accent)]">{statusMsg}</span>
            <button
              type="submit"
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Add Sample
            </button>
          </div>
        </form>

        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold text-lg text-[var(--text-main)]">{item.title}</h2>
                  <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/12 px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
                    {item.skill}
                  </span>
                </div>
                <p className="text-sm text-[var(--text-muted)]">{item.summary}</p>
                {item.sample_url && (
                  <a
                    href={item.sample_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center rounded-md border border-[var(--accent)]/40 bg-[var(--accent)]/10 px-2.5 py-1 text-xs font-medium text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
                  >
                    View Sample
                  </a>
                )}
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] transition hover:border-[var(--accent)]"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
