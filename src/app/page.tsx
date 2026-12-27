"use client";

import { useEffect, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  DirectChatModal,
  type DirectChatPeer,
} from "@/components/DirectChatModal";

type MatchItem = DirectChatPeer & {
  matchScore: number;
};

type SwapRequestRecord = {
  id: string;
  peerId: string;
  peerName: string;
  offers: string;
  wants: string;
  status: "Pending";
  createdAt: string;
};

const SWAPS_KEY = "skillswap_requests_v1";
const TAGLINE = "Learn. Share. Grow Together.";

const matches: MatchItem[] = [
  {
    id: "peer-1",
    name: "Ayesha Khan",
    initials: "AK",
    university: "NUST",
    role: "UI Designer",
    offers: "Figma",
    wants: "Next.js",
    online: true,
    matchScore: 95,
  },
  {
    id: "peer-2",
    name: "Bilal Ahmed",
    initials: "BA",
    university: "FAST-NUCES",
    role: "Backend Dev",
    offers: "Node.js",
    wants: "UI/UX Design",
    online: true,
    matchScore: 92,
  },
  {
    id: "peer-3",
    name: "Sara Tariq",
    initials: "ST",
    university: "LUMS",
    role: "Video Editor",
    offers: "Premiere Pro",
    wants: "React",
    online: false,
    matchScore: 89,
  },
  {
    id: "peer-4",
    name: "Hamza Raza",
    initials: "HR",
    university: "IBA",
    role: "Growth & SEO",
    offers: "SEO & Copy",
    wants: "Python",
    online: true,
    matchScore: 91,
  },
  {
    id: "peer-5",
    name: "Zoya Malik",
    initials: "ZM",
    university: "COMSATS",
    role: "AI Engineer",
    offers: "Python & ML",
    wants: "TypeScript",
    online: true,
    matchScore: 94,
  },
  {
    id: "peer-6",
    name: "Usman Farooq",
    initials: "UF",
    university: "NED",
    role: "Mobile Dev",
    offers: "Flutter",
    wants: "Tailwind CSS",
    online: false,
    matchScore: 88,
  },
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activePeer, setActivePeer] = useState<DirectChatPeer | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SWAPS_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as SwapRequestRecord[];
      setRequestedIds(saved.map((item) => item.peerId));
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const handleSwapRequest = (peer: MatchItem) => {
    if (requestedIds.includes(peer.id)) return;

    const updatedIds = [...requestedIds, peer.id];
    setRequestedIds(updatedIds);

    try {
      const raw = window.localStorage.getItem(SWAPS_KEY);
      const existing = raw ? (JSON.parse(raw) as SwapRequestRecord[]) : [];
      const nextRecord: SwapRequestRecord = {
        id: `swap-${Date.now()}`,
        peerId: peer.id,
        peerName: peer.name,
        offers: peer.offers,
        wants: peer.wants,
        status: "Pending",
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      window.localStorage.setItem(
        SWAPS_KEY,
        JSON.stringify([nextRecord, ...existing])
      );
      window.dispatchEvent(new Event("skillswap:swaps-updated"));
    } catch {
      // Ignore storage write errors
    }

    setNotice(`${peer.name} ko swap request bhej di gayi hai.`);
    window.setTimeout(() => setNotice(null), 2800);
  };

  const visible = matches.filter((m) =>
    `${m.name} ${m.university} ${m.offers} ${m.wants}`
      .toLowerCase()
      .includes(query.toLowerCase())
  );

  const avgMatch = Math.round(
    matches.reduce((acc, item) => acc + item.matchScore, 0) / matches.length
  );
  const onlineCount = matches.filter((item) => item.online).length;

  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-700/70 bg-gradient-to-br from-[#0b1220] via-[#090d16] to-[#05070c] p-6 shadow-2xl">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />
                Shark Tank Cohort • Zero Cash Swaps
              </span>
              <span className="rounded-full border border-slate-700 bg-slate-900/80 px-3 py-1 text-[11px] font-medium text-slate-300">
                {TAGLINE}
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <BrandLogo
                sizeClass="h-12 w-12"
                priorityLabel="SkillSwap Ai logo"
              />
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Trade Real Skills. Skip Tuition Hype.
                </h1>
                <p className="mt-1 max-w-2xl text-sm text-slate-300">
                  NUST, FAST, LUMS, IBA, COMSATS aur NED ke top builders ke
                  saath direct skill barter karo — aaj Figma sikhao, kal Next.js
                  ya AI ship karo.
                </p>
              </div>
            </div>
          </div>

          <div className="w-full lg:max-w-xs">
            <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Filter Matches
            </label>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Figma, Next.js, NUST..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-2 gap-3 border-t border-slate-800/90 pt-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Verified Peers
            </p>
            <p className="mt-1 text-lg font-bold text-white">
              {matches.length} Builders
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Online Now
            </p>
            <p className="mt-1 text-lg font-bold text-emerald-400">
              {onlineCount} Live
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Avg Compatibility
            </p>
            <p className="mt-1 text-lg font-bold text-cyan-300">{avgMatch}%</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-400">
              Swaps Sent
            </p>
            <p className="mt-1 text-lg font-bold text-white">
              {requestedIds.length} Active
            </p>
          </div>
        </div>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((peer) => {
          const isRequested = requestedIds.includes(peer.id);

          return (
            <div
              key={peer.id}
              className="space-y-3 rounded-2xl border border-slate-800 bg-[#0b101b] p-4 transition hover:border-slate-600"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-600/70 bg-gradient-to-br from-slate-700 via-slate-800 to-slate-950 text-xs font-bold text-slate-100 shadow-sm">
                    {peer.initials}
                    {peer.online && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0b101b] bg-emerald-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {peer.name}
                    </p>
                    <p className="text-xs text-slate-400">
                      {peer.university} • {peer.role}
                    </p>
                  </div>
                </div>
                <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                  {peer.matchScore}%
                </span>
              </div>

              <p className="text-xs text-slate-400">
                <span className="font-medium text-emerald-400">
                  {peer.offers}
                </span>{" "}
                ⇄{" "}
                <span className="font-medium text-cyan-300">{peer.wants}</span>
              </p>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActivePeer(peer)}
                  className="flex-1 rounded-xl bg-white py-2 text-xs font-semibold text-slate-950 transition hover:bg-slate-200"
                >
                  Message
                </button>
                <button
                  type="button"
                  disabled={isRequested}
                  onClick={() => handleSwapRequest(peer)}
                  className={`rounded-xl border px-3 py-2 text-xs font-medium transition ${
                    isRequested
                      ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300"
                      : "border-slate-700 bg-slate-900 text-slate-100 hover:border-cyan-400/60"
                  }`}
                >
                  {isRequested ? "Requested ✓" : "Swap"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <DirectChatModal peer={activePeer} onClose={() => setActivePeer(null)} />
    </div>
  );
}
