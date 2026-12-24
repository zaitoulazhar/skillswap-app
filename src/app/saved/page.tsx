"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

type SavedStudent = {
  id: string;
  name: string;
  headline: string;
  skills: string[];
  match_score: number;
};

const STORAGE_KEY = "skillswap_saved_students_v1";

const DEFAULT_STUDENTS: SavedStudent[] = [
  {
    id: "s-1",
    name: "Ayesha Siddiqui",
    headline: "Content Writer & Research Specialist",
    skills: ["Blogs", "Captions", "SEO"],
    match_score: 86,
  },
  {
    id: "s-2",
    name: "Bilal Ahmed",
    headline: "Frontend & Tailwind Builder",
    skills: ["Next.js", "TypeScript", "UI"],
    match_score: 91,
  },
];

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export default function SavedPage() {
  const [students, setStudents] = useState<SavedStudent[]>(DEFAULT_STUDENTS);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase.from("saved_students").select("*");
        if (active && !error && data && data.length > 0) {
          setStudents(data as SavedStudent[]);
          return;
        }
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (active && raw) setStudents(JSON.parse(raw) as SavedStudent[]);
      } catch {
        // ignore
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.headline.toLowerCase().includes(q) ||
        s.skills.some((k) => k.toLowerCase().includes(q))
    );
  }, [students, query]);

  async function removeStudent(id: string) {
    const next = students.filter((s) => s.id !== id);
    setStudents(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("saved_students").delete().eq("id", id);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-main)]">Saved Students</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Bookmark kiye gaye students jinke saath swap karna hai.
            </p>
          </div>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or skill..."
            className="w-64 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-sm text-[var(--text-muted)]">
            Koi saved student nahi mila.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filtered.map((student) => (
              <div
                key={student.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-lg text-[var(--text-main)]">
                      {student.name}
                    </h2>
                    <p className="text-sm text-[var(--text-muted)]">{student.headline}</p>
                  </div>
                  <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/12 px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
                    {student.match_score}% Match
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {student.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-muted)]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Link
                    href="/swaps"
                    className="rounded-lg bg-[var(--accent)] px-3.5 py-1.5 text-sm font-semibold text-white transition hover:opacity-90"
                  >
                    Request Swap
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeStudent(student.id)}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-sm font-medium text-[var(--text-main)] transition hover:border-[var(--accent)]"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
