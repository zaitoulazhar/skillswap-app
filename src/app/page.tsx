"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

type Category = "All" | "Design & UI" | "Development" | "Video & Editing" | "Content & Writing";

type StudentMatch = {
  id: string;
  name: string;
  status: string;
  match: number;
  headline: string;
  category: Exclude<Category, "All">;
  skills: string[];
  note: string;
};

type MiniMsg = {
  id: string;
  sender: "them" | "you";
  text: string;
  time: string;
};

const STUDENTS: StudentMatch[] = [
  {
    id: "ali",
    name: "Ali Raza",
    status: "Active now",
    match: 93,
    headline: "Minimalist logos aur social media posts 24 hours mein.",
    category: "Design & UI",
    skills: ["Graphic Design", "Logo Design", "Canva", "Posters"],
    note: "Social media posts aur creative graphic design ke liye behtareen match hai.",
  },
  {
    id: "sara",
    name: "Sara Khan",
    status: "Online",
    match: 94,
    headline: "Python scripts, data cleaning aur bug fixing expert.",
    category: "Development",
    skills: ["Python", "Data Science", "Automations", "API Integration"],
    note: "Fast scripts aur clean backend logic ke liye solid option.",
  },
  {
    id: "usman",
    name: "Usman Tariq",
    status: "Online",
    match: 89,
    headline: "YouTube aur Instagram reels editing fast delivery.",
    category: "Video & Editing",
    skills: ["Video Editing", "Reels", "Premiere Pro", "CapCut"],
    note: "Short-form retention edits aur hooks mein mahir.",
  },
  {
    id: "ayesha",
    name: "Ayesha Siddiqui",
    status: "5m ago",
    match: 86,
    headline: "Blogs, captions aur assignment reports likhti hoon.",
    category: "Content & Writing",
    skills: ["Content Writing", "Copywriting", "SEO", "Research"],
    note: "Clear structure aur Roman Urdu / English drafts ke liye best.",
  },
];

const SAVED_KEY = "skillswap_saved_students_v1";
const SWAPS_KEY = "skillswap_swaps_v1";

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export default function ExplorePage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category>("All");
  const [sentIds, setSentIds] = useState<string[]>(["ali"]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [activeStudent, setActiveStudent] = useState<StudentMatch>(STUDENTS[0]);
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState("");
  const [chatsByStudent, setChatsByStudent] = useState<Record<string, MiniMsg[]>>({
    ali: [
      { id: "1", sender: "them", text: "Aap kis type ki post design karwana chahte hain?", time: "10:42 AM" },
      { id: "2", sender: "you", text: "Mujhe Instagram carousel post chahiye.", time: "10:43 AM" },
    ],
    sara: [{ id: "3", sender: "them", text: "Kaunsi Python script ya API fix karni hai?", time: "11:05 AM" }],
    usman: [{ id: "4", sender: "them", text: "Raw clips bhej do, hook cut ready kar dunga.", time: "12:10 PM" }],
    ayesha: [{ id: "5", sender: "them", text: "Topic aur word count bata dein.", time: "01:15 PM" }],
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Array<{ id: string }>;
        setSavedIds(parsed.map((x) => x.id));
      }
    } catch {
      // ignore
    }
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STUDENTS.filter((s) => {
      const catOk = category === "All" || s.category === category;
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.headline.toLowerCase().includes(q) ||
        s.skills.some((k) => k.toLowerCase().includes(q));
      return catOk && qOk;
    });
  }, [search, category]);

  async function handleRequestSwap(student: StudentMatch) {
    setActiveStudent(student);
    if (!sentIds.includes(student.id)) {
      setSentIds((prev) => [...prev, student.id]);
    }
    setToast(`${student.name} ko swap request bhej di gayi.`);

    const newSwap = {
      id: `swap-${Date.now()}`,
      student_name: student.name,
      offered_skill: "Next.js & AI Help",
      requested_skill: student.skills[0] || "Skill Swap",
      direction: "outgoing",
      status: "pending",
      note: search || "Explore page se bheji gayi request.",
      created_at: "Just now",
    };

    try {
      const existing = JSON.parse(localStorage.getItem(SWAPS_KEY) || "[]");
      localStorage.setItem(SWAPS_KEY, JSON.stringify([newSwap, ...existing]));
    } catch {
      // ignore
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("swap_requests").insert(newSwap);
    }
  }

  async function handleToggleSave(student: StudentMatch) {
    let nextIds: string[];
    let currentList: Array<{ id: string; name: string; headline: string; skills: string[]; match_score: number }> = [];
    try {
      currentList = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    } catch {
      currentList = [];
    }

    if (savedIds.includes(student.id)) {
      nextIds = savedIds.filter((id) => id !== student.id);
      currentList = currentList.filter((item) => item.id !== student.id);
      setToast(`${student.name} Saved Students se hata diya gaya.`);
    } else {
      nextIds = [...savedIds, student.id];
      currentList = [
        {
          id: student.id,
          name: student.name,
          headline: student.headline,
          skills: student.skills,
          match_score: student.match,
        },
        ...currentList.filter((item) => item.id !== student.id),
      ];
      setToast(`${student.name} Saved Students mein save ho gaya.`);
    }

    setSavedIds(nextIds);
    try {
      localStorage.setItem(SAVED_KEY, JSON.stringify(currentList));
    } catch {
      // ignore
    }
  }

  function sendMiniMessage(textValue?: string) {
    const clean = (textValue ?? draft).trim();
    if (!clean) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setChatsByStudent((prev) => ({
      ...prev,
      [activeStudent.id]: [
        ...(prev[activeStudent.id] || []),
        { id: `${Date.now()}`, sender: "you", text: clean, time: now },
      ],
    }));
    if (!textValue) setDraft("");
  }

  const activeMsgs = chatsByStudent[activeStudent.id] || [];

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col">
      {/* Center + Right Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-[260px] max-w-2xl">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search skills, tools, or freelance services..."
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
            />
            <button
              type="button"
              onClick={() => setToast("AI Matchmaker ne best swappers highlight kar diye.")}
              className="shrink-0 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-semibold text-white hover:opacity-90 transition"
            >
              AI Match
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/portfolio"
              className="rounded-lg bg-[var(--accent)] px-3.5 py-2 text-sm font-medium text-white hover:opacity-90 transition"
            >
              + New Swap Offer
            </Link>
          </div>
        </header>

        <div className="flex-1 grid grid-cols-1 xl:grid-cols-[1fr_360px] min-h-0">
          {/* Center Column */}
          <main className="p-5 space-y-5 overflow-y-auto">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-[var(--text-main)]">Explore / AI Match Maker</span>
                <span className="rounded-full border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-2.5 py-0.5 text-xs font-medium text-[var(--accent)]">
                  {filtered.length} Active Swappers Online
                </span>
              </div>
              {toast && <span className="text-xs font-medium text-[var(--accent)]">{toast}</span>}
            </div>

            {/* AI Banner */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 space-y-2.5">
              <p className="text-sm font-semibold text-[var(--accent)]">AI Matchmaker Insights</p>
              <p className="text-sm text-[var(--text-main)]">
                Aapki skill swap zaroorat ke liye behtareen student matches dhoonde gaye hain jo practical skills mein mahir hain.
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {["Graphic Design", "Social Media Posts", "Canva & Photoshop", "Brand Assets"].map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-2.5 py-1 font-medium text-[var(--accent)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {(["All", "Design & UI", "Development", "Video & Editing", "Content & Writing"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setCategory(tab)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
                      category === tab
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                        : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            {/* Matches Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              {filtered.map((student) => {
                const isSent = sentIds.includes(student.id);
                const isSaved = savedIds.includes(student.id);
                const isSelected = activeStudent.id === student.id;

                return (
                  <div
                    key={student.id}
                    onClick={() => setActiveStudent(student)}
                    className={`cursor-pointer rounded-xl border p-4 space-y-3 transition ${
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--bg-card)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[var(--accent)]/60"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-semibold text-[var(--text-main)]">
                          {student.name}{" "}
                          <span className="text-xs font-normal text-[var(--accent)]">
                            · {student.status}
                          </span>
                        </h2>
                        <p className="text-xs font-medium text-[var(--accent)] mt-0.5">
                          {student.match}% Match — AI Top Pick
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleSave(student);
                        }}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                          isSaved
                            ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent)]"
                            : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                        }`}
                      >
                        {isSaved ? "Saved" : "Save"}
                      </button>
                    </div>

                    <p className="text-sm text-[var(--text-main)]">{student.headline}</p>

                    <div className="flex flex-wrap gap-1.5">
                      {student.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-xs text-[var(--text-muted)]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRequestSwap(student);
                      }}
                      className={`w-full rounded-lg py-2 text-sm font-semibold border transition ${
                        isSent
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : "border-[var(--accent)]/60 bg-[var(--accent)]/15 text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white"
                      }`}
                    >
                      {isSent ? "✓ Swap Sent" : "Request Swap"}
                    </button>

                    <p className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2.5 text-xs text-[var(--text-muted)]">
                      {student.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </main>

          {/* Right Active Chat Panel */}
          <aside className="border-t xl:border-t-0 xl:border-l border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Active Chat</p>
                  <h3 className="font-semibold text-[var(--text-main)]">{activeStudent.name}</h3>
                </div>
                <span className="text-xs font-medium text-[var(--accent)]">{activeStudent.status}</span>
              </div>

              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                {activeMsgs.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl px-3.5 py-2.5 text-sm max-w-[88%] ${
                      m.sender === "you"
                        ? "ml-auto bg-[var(--accent)] text-white"
                        : "bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-main)]"
                    }`}
                  >
                    <p>{m.text}</p>
                    <span
                      className={`block text-[10px] mt-1 ${
                        m.sender === "you" ? "text-white/80" : "text-[var(--text-muted)]"
                      }`}
                    >
                      {m.time}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {["Share Requirements", "Ask for Portfolio", "Discuss Swap"].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMiniMessage(chip)}
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs text-[var(--text-main)] hover:border-[var(--accent)] transition"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") sendMiniMessage();
                  }}
                  placeholder="Type a message..."
                  className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={() => sendMiniMessage()}
                  className="rounded-lg bg-[var(--accent)] px-3 py-2 text-sm font-semibold text-white hover:opacity-90 transition"
                >
                  Send
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleRequestSwap(activeStudent)}
                className="w-full rounded-lg border border-[var(--accent)]/60 bg-[var(--accent)]/15 py-2 text-sm font-semibold text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white transition"
              >
                Send Swap Offer
              </button>

              <Link
                href="/chat"
                className="block w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 text-center text-sm text-[var(--text-main)] hover:border-[var(--accent)] transition"
              >
                View Full Chat Board
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

