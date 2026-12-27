"use client";

import { useEffect, useMemo, useState } from "react";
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
    role: "UI/UX Designer",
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
    role: "Backend Engineer",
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
    role: "Mobile Developer",
    offers: "Flutter",
    wants: "Tailwind CSS",
    online: false,
    matchScore: 88,
  },
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [onlyOnline, setOnlyOnline] = useState(false);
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

  const visible = useMemo(
    () =>
      matches.filter((m) => {
        if (onlyOnline && !m.online) return false;
        return `${m.name} ${m.university} ${m.role} ${m.offers} ${m.wants}`
          .toLowerCase()
          .includes(query.toLowerCase());
      }),
    [query, onlyOnline]
  );

  const avgMatch = Math.round(
    matches.reduce((acc, item) => acc + item.matchScore, 0) / matches.length
  );
  const onlineCount = matches.filter((item) => item.online).length;

  return (
    <div className="space-y-6">
      <section className="platinum-card rounded-3xl p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="hidden rounded-2xl border border-white/15 bg-black/40 p-2 sm:block">
              <BrandLogo
                sizeClass="h-14 w-14"
                priorityLabel="SkillSwap Ai logo"
              />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium tracking-wide text-zinc-300">
                {TAGLINE}
              </p>
              <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Explore Matches
              </h1>
              <p className="max-w-2xl text-sm text-zinc-400">
                Verified builders aur university talent ke saath direct skill
                exchange — clean proof of work, zero friction.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:w-[390px]">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Skill, university ya naam..."
              className="w-full rounded-xl border border-white/12 bg-black/45 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none transition focus:border-white/40"
            />
            <button
              type="button"
              onClick={() => setOnlyOnline((prev) => !prev)}
              className={`shrink-0 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                onlyOnline
                  ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                  : "border-white/12 bg-white/[0.05] text-zinc-200 hover:border-white/30"
              }`}
            >
              {onlyOnline ? "Online ✓" : "All"}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
            <p className="text-xs text-zinc-400">Matches</p>
            <p className="mt-1 text-lg font-bold text-white">{matches.length}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
            <p className="text-xs text-zinc-400">Online Now</p>
            <p className="mt-1 text-lg font-bold text-emerald-400">
              {onlineCount}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
            <p className="text-xs text-zinc-400">Avg Match</p>
            <p className="mt-1 text-lg font-bold text-zinc-100">{avgMatch}%</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/35 px-4 py-3">
            <p className="text-xs text-zinc-400">Requests Sent</p>
            <p className="mt-1 text-lg font-bold text-white">
              {requestedIds.length}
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
            <article
              key={peer.id}
              className="platinum-card flex flex-col justify-between rounded-2xl p-5 transition hover:border-white/25"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-xs font-bold text-white">
                      {peer.initials}
                      {peer.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0e1015] bg-emerald-400" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-sm font-semibold text-white">
                        {peer.name}
                      </h2>
                      <p className="text-xs text-zinc-400">
                        {peer.university} • {peer.role}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-white/15 bg-white/[0.07] px-2 py-0.5 text-xs font-semibold text-zinc-100">
                    {peer.matchScore}%
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-xs">
                  <span className="font-medium text-emerald-400">
                    {peer.offers}
                  </span>
                  <span className="text-zinc-500">⇄</span>
                  <span className="font-medium text-zinc-200">{peer.wants}</span>
                </div>
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActivePeer(peer)}
                  className="flex-1 rounded-xl bg-white py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
                >
                  Message
                </button>
                <button
                  type="button"
                  disabled={isRequested}
                  onClick={() => handleSwapRequest(peer)}
                  className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition ${
                    isRequested
                      ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                      : "border-white/15 bg-white/[0.05] text-white hover:border-white/35"
                  }`}
                >
                  {isRequested ? "Requested ✓" : "Swap"}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <DirectChatModal peer={activePeer} onClose={() => setActivePeer(null)} />
    </div>
  );
}
