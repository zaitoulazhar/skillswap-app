"use client";

import { useMemo, useState } from "react";
import { DirectChatModal, type DirectChatPeer } from "@/components/DirectChatModal";

type StudentMatch = {
  id: string;
  name: string;
  initials: string;
  university: string;
  role: string;
  category: "Web & App Dev" | "UI/UX Design" | "AI & Data" | "Content & Video";
  offers: string;
  wants: string;
  matchScore: number;
  rating: string;
  swapsCompleted: number;
  online: boolean;
  aiReason: string;
  portfolioPreview: string;
};

const initialMatches: StudentMatch[] = [
  {
    id: "1",
    name: "Ayesha Tariq",
    initials: "AT",
    university: "NUST • CS '26",
    role: "Lead Product & UI/UX Designer",
    category: "UI/UX Design",
    offers: "Figma Design Systems & Interactive Prototypes",
    wants: "Next.js & TypeScript Frontend Architecture",
    matchScore: 98,
    rating: "4.9",
    swapsCompleted: 14,
    online: true,
    aiReason: "Exact mutual stack symmetry • Both active on weekends",
    portfolioPreview: "3 SaaS Dashboards • 12k Dribbble views",
  },
  {
    id: "2",
    name: "Hamza Siddiqui",
    initials: "HS",
    university: "FAST-NUCES • AI '25",
    role: "Applied AI & LLM Engineer",
    category: "AI & Data",
    offers: "RAG Pipelines, Fine-Tuning & FastAPI",
    wants: "Investor Pitch Deck & Brand Identity",
    matchScore: 95,
    rating: "5.0",
    swapsCompleted: 21,
    online: true,
    aiReason: "Top 1% verified builder • Instant synergy with your profile",
    portfolioPreview: "2 Hackathon Wins • 4 Open-Source AI Agents",
  },
  {
    id: "3",
    name: "Bilal Mahmood",
    initials: "BM",
    university: "LUMS • SDSB '26",
    role: "Full-Stack TypeScript Developer",
    category: "Web & App Dev",
    offers: "React, Node.js, Stripe & Supabase",
    wants: "Product Launch Video & Motion Graphics",
    matchScore: 92,
    rating: "4.8",
    swapsCompleted: 9,
    online: false,
    aiReason: "Complementary sprint schedule • Fast 2h response time",
    portfolioPreview: "Shipped 4 MVPs • YC Startup School Alum",
  },
  {
    id: "4",
    name: "Sara Khan",
    initials: "SK",
    university: "IBA Karachi • Media '25",
    role: "Motion & Brand Storyteller",
    category: "Content & Video",
    offers: "After Effects, 3D Trailers & Viral Reels",
    wants: "Custom Portfolio Website in Next.js",
    matchScore: 90,
    rating: "4.9",
    swapsCompleted: 17,
    online: true,
    aiReason: "High mutual demand • Verified university credentials",
    portfolioPreview: "1.4M+ Organic Views • 17 Completed Swaps",
  },
];

const categories = [
  "All Matches",
  "Web & App Dev",
  "UI/UX Design",
  "AI & Data",
  "Content & Video",
] as const;

export default function ExploreMatchesPage() {
  const [matches, setMatches] = useState<StudentMatch[]>(initialMatches);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<(typeof categories)[number]>("All Matches");
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [aiScanning, setAiScanning] = useState(false);
  const [activeChatPeer, setActiveChatPeer] = useState<DirectChatPeer | null>(null);

  const [offerSkill, setOfferSkill] = useState("");
  const [wantSkill, setWantSkill] = useState("");
  const [offerCategory, setOfferCategory] =
    useState<StudentMatch["category"]>("Web & App Dev");

  const filteredMatches = useMemo(() => {
    return matches.filter((m) => {
      const matchesCat =
        selectedCategory === "All Matches" || m.category === selectedCategory;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.offers.toLowerCase().includes(q) ||
        m.wants.toLowerCase().includes(q) ||
        m.university.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [matches, search, selectedCategory]);

  const toggleRequest = (id: string) => {
    setRequestedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const triggerAiRescan = () => {
    setAiScanning(true);
    setTimeout(() => {
      setMatches((prev) => [...prev].sort((a, b) => b.matchScore - a.matchScore));
      setAiScanning(false);
    }, 650);
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerSkill.trim() || !wantSkill.trim()) return;

    const newEntry: StudentMatch = {
      id: Date.now().toString(),
      name: "Zain Ahmed (You)",
      initials: "ZA",
      university: "Verified Builder • Pro",
      role: "Live Swap Broadcast",
      category: offerCategory,
      offers: offerSkill.trim(),
      wants: wantSkill.trim(),
      matchScore: 99,
      rating: "4.9",
      swapsCompleted: 12,
      online: true,
      aiReason: "Just launched • Broadcasted to 48 high-compatibility peers",
      portfolioPreview: "Verified GitHub & Live Case Studies",
    };

    setMatches((prev) => [newEntry, ...prev]);
    setOfferSkill("");
    setWantSkill("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-gradient-to-br from-[#121626] via-[#0c0f1a] to-[#080a11] p-6 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.85)] md:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#7c5cff]/25 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 left-1/4 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3.5">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#7c5cff]/35 bg-[#7c5cff]/10 px-3.5 py-1 text-xs font-semibold text-[#c4b5fd]">
              <span>✦ Neural Skill-Barter Protocol</span>
              <span className="text-white/25">•</span>
              <span className="text-emerald-400">4 Verified Builders Online</span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl md:leading-[1.15]">
              Don&apos;t Pay for Talent.{" "}
              <span className="bg-gradient-to-r from-[#c4b5fd] via-[#7c5cff] to-[#38bdf8] bg-clip-text text-transparent">
                Swap Skills with AI.
              </span>
            </h1>

            <p className="text-sm leading-relaxed text-[var(--text-muted)] sm:text-base">
              Our neural matchmaker pairs verified university developers, designers, and AI engineers to co-build real startups—with zero cash and verified proof-of-work.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={triggerAiRescan}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-elevated)]/80 px-4 py-3.5 text-xs font-semibold text-[var(--text-main)] transition hover:border-[#7c5cff]/50 sm:text-sm"
            >
              <span className={aiScanning ? "animate-spin" : ""}>⟳</span>
              <span>{aiScanning ? "Matching..." : "Run AI Match"}</span>
            </button>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#7c5cff] to-[#5b3df5] px-5 py-3.5 text-xs font-semibold text-white shadow-[0_12px_32px_-6px_rgba(124,92,255,0.8)] transition hover:brightness-110 active:scale-[0.98] sm:text-sm"
            >
              <span className="text-base leading-none">+</span>
              <span>New Swap Offer</span>
            </button>
          </div>
        </div>

        <div className="relative mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/5 bg-white/[0.025] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Match Accuracy
            </p>
            <p className="mt-1 text-xl font-extrabold text-white">98.4%</p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-white/[0.025] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Verified Students
            </p>
            <p className="mt-1 text-xl font-extrabold text-emerald-400">1,280+</p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-white/[0.025] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Avg. Delivery
            </p>
            <p className="mt-1 text-xl font-extrabold text-white">48 Hrs</p>
          </div>
          <div className="rounded-2xl border border-white/5 bg-white/[0.025] p-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Cash Required
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#a78bfa]">$0.00</p>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative flex-1">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skills (Figma, Next.js, RAG, After Effects) or university..."
            className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 pl-10 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[#7c5cff] focus:outline-none focus:ring-2 focus:ring-[#7c5cff]/25"
          />
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[var(--text-muted)]">
            ⌕
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-[#7c5cff] text-white shadow-[0_6px_18px_-4px_rgba(124,92,255,0.65)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-main)]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {filteredMatches.map((student) => {
          const isRequested = requestedIds.includes(student.id);
          const isSaved = savedIds.includes(student.id);

          return (
            <article
              key={student.id}
              className="group relative flex flex-col justify-between rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#7c5cff]/45 hover:shadow-[0_24px_50px_-18px_rgba(124,92,255,0.38)] sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c5cff]/35 via-[#6344f5]/20 to-[#38bdf8]/25 text-sm font-bold text-[#c4b5fd] ring-1 ring-white/10">
                      {student.initials}
                      {student.online && (
                        <span
                          title="Online now"
                          className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg-card)] bg-emerald-400"
                        />
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-[var(--text-main)]">
                          {student.name}
                        </h2>
                        <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
                          {student.university}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {student.role} • ★ {student.rating} ({student.swapsCompleted} swaps)
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 rounded-2xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-1.5 text-right">
                    <p className="text-xs font-extrabold text-emerald-400">
                      {student.matchScore}% Match
                    </p>
                    <p className="text-[10px] text-emerald-300/80">AI Synergy</p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)]/75 p-3.5 sm:grid-cols-2">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                      ✦ Offers Skill
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--text-main)] sm:text-sm">
                      {student.offers}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#7c5cff]/25 bg-[#7c5cff]/[0.07] p-3">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#a78bfa]">
                      ⇄ Wants in Return
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[var(--text-main)] sm:text-sm">
                      {student.wants}
                    </p>
                  </div>
                </div>

                <div className="mt-3.5 space-y-2">
                  <div className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2 text-xs">
                    <span className="text-[var(--text-muted)]">Verified Proof:</span>
                    <span className="font-medium text-[var(--text-main)]">
                      {student.portfolioPreview}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-[var(--bg-elevated)]/65 px-3 py-2 text-xs text-[var(--text-muted)]">
                    <span className="text-[#a78bfa]">⚡</span>
                    <span>{student.aiReason}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-[var(--border-subtle)] pt-4">
                <button
                  type="button"
                  onClick={() => toggleRequest(student.id)}
                  className={`flex-1 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition active:scale-[0.99] sm:text-sm ${
                    isRequested
                      ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "bg-gradient-to-r from-[#7c5cff] to-[#6344f5] text-white shadow-[0_8px_22px_-6px_rgba(124,92,255,0.75)] hover:brightness-110"
                  }`}
                >
                  {isRequested ? "✓ Proposal Sent" : "Propose Swap"}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveChatPeer({
                      id: student.id,
                      name: student.name,
                      initials: student.initials,
                      university: student.university,
                      role: student.role,
                      offers: student.offers,
                      wants: student.wants,
                      online: student.online,
                    })
                  }
                  className="rounded-xl border border-[#7c5cff]/40 bg-[#7c5cff]/12 px-3.5 py-2.5 text-xs font-semibold text-[#c4b5fd] transition hover:bg-[#7c5cff]/22 sm:text-sm"
                >
                  💬 Chat
                </button>

                <button
                  type="button"
                  onClick={() => toggleSave(student.id)}
                  aria-label="Save student"
                  className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    isSaved
                      ? "border-[#7c5cff]/50 bg-[#7c5cff]/15 text-[#c4b5fd]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
                  }`}
                >
                  {isSaved ? "★" : "☆"}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[var(--text-main)]">
                  Publish AI Swap Offer
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Instantly notify top-matched builders across campuses
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg border border-[var(--border-subtle)] px-2.5 py-1 text-xs text-[var(--text-muted)]"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateOffer} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
                  Skill Category
                </label>
                <select
                  value={offerCategory}
                  onChange={(e) =>
                    setOfferCategory(e.target.value as StudentMatch["category"])
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-main)] focus:border-[#7c5cff] focus:outline-none"
                >
                  <option value="Web & App Dev">Web & App Dev</option>
                  <option value="UI/UX Design">UI/UX Design</option>
                  <option value="AI & Data">AI & Data</option>
                  <option value="Content & Video">Content & Video</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
                  Skill You Offer
                </label>
                <input
                  type="text"
                  required
                  value={offerSkill}
                  onChange={(e) => setOfferSkill(e.target.value)}
                  placeholder="e.g. Full-Stack Next.js & AI Integration"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[#7c5cff] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[var(--text-muted)]">
                  Skill You Want in Return
                </label>
                <input
                  type="text"
                  required
                  value={wantSkill}
                  onChange={(e) => setWantSkill(e.target.value)}
                  placeholder="e.g. Investor Pitch Deck UI/UX"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[#7c5cff] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-subtle)] px-4 py-2.5 text-xs font-semibold text-[var(--text-muted)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#7c5cff] to-[#6344f5] px-5 py-2.5 text-xs font-semibold text-white shadow-lg"
                >
                  Launch Offer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <DirectChatModal
        peer={activeChatPeer}
        onClose={() => setActiveChatPeer(null)}
      />
    </div>
  );
}
