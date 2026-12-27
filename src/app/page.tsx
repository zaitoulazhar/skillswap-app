"use client";

import { useEffect, useMemo, useState } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  DirectChatModal,
  type DirectChatPeer,
} from "@/components/DirectChatModal";

type MatchItem = DirectChatPeer & {
  matchScore: number;
  valuation: string;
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
    role: "Principal UI Architect",
    offers: "Figma Systems",
    wants: "Next.js App Router",
    online: true,
    matchScore: 95,
    valuation: "TIER-S",
  },
  {
    id: "peer-2",
    name: "Bilal Ahmed",
    initials: "BA",
    university: "FAST-NUCES",
    role: "Distributed Systems Lead",
    offers: "Node.js & Redis",
    wants: "Design Systems",
    online: true,
    matchScore: 92,
    valuation: "TIER-A",
  },
  {
    id: "peer-3",
    name: "Sara Tariq",
    initials: "ST",
    university: "LUMS",
    role: "Commercial Editor",
    offers: "Premiere & Motion",
    wants: "React UI",
    online: false,
    matchScore: 89,
    valuation: "TIER-A",
  },
  {
    id: "peer-4",
    name: "Hamza Raza",
    initials: "HR",
    university: "IBA",
    role: "Growth Strategist",
    offers: "SEO & Positioning",
    wants: "Python Automation",
    online: true,
    matchScore: 91,
    valuation: "TIER-A",
  },
  {
    id: "peer-5",
    name: "Zoya Malik",
    initials: "ZM",
    university: "COMSATS",
    role: "Applied ML Engineer",
    offers: "Python & LLM Ops",
    wants: "TypeScript",
    online: true,
    matchScore: 94,
    valuation: "TIER-S",
  },
  {
    id: "peer-6",
    name: "Usman Farooq",
    initials: "UF",
    university: "NED",
    role: "Mobile Systems Dev",
    offers: "Flutter Native",
    wants: "Tailwind Architecture",
    online: false,
    matchScore: 88,
    valuation: "TIER-B",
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

    setNotice(`Swap term sheet sent to ${peer.name}.`);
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
      <section className="titanium-panel relative overflow-hidden rounded-3xl p-6 md:p-8">
        <div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md border border-slate-600/70 bg-slate-900 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-slate-200">
                SHARK TANK EDITION • EQUITY-FREE BARTER
              </span>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-emerald-300">
                {TAGLINE}
              </span>
            </div>

            <div className="flex items-start gap-4">
              <div className="hidden rounded-2xl border border-slate-600/50 bg-slate-950 p-1.5 sm:block">
                <BrandLogo
                  sizeClass="h-14 w-14"
                  priorityLabel="SkillSwap Ai logo"
                />
              </div>
              <div>
                <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
                  Capitalize Your Craft.
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
                  Pakistan ke top university operators ke saath direct skill
                  exchange desks — aaj Figma ya ML architecture deliver karo,
                  kal production Next.js ya growth engine own karo.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center xl:w-[420px]">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search stack, uni, operator..."
              className="w-full rounded-xl border border-slate-700/80 bg-[#05080f] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-slate-300"
            />
            <button
              type="button"
              onClick={() => setOnlyOnline((prev) => !prev)}
              className={`shrink-0 rounded-xl border px-4 py-2.5 font-mono text-xs font-semibold transition ${
                onlyOnline
                  ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-300"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
              }`}
            >
              {onlyOnline ? "LIVE ONLY ✓" : "ALL DESKS"}
            </button>
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-800/90 pt-5 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800/90 bg-[#05080f]/80 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Active Operators
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-white">
              0{matches.length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800/90 bg-[#05080f]/80 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Online Desks
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-emerald-400">
              0{onlineCount}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800/90 bg-[#05080f]/80 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Avg Signal Match
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-slate-100">
              {avgMatch}%
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800/90 bg-[#05080f]/80 p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-500">
              Open Term Sheets
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold text-sky-300">
              0{requestedIds.length}
            </p>
          </div>
        </div>
      </section>

      {notice && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 font-mono text-xs text-emerald-300">
          {notice}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((peer) => {
          const isRequested = requestedIds.includes(peer.id);

          return (
            <article
              key={peer.id}
              className="titanium-panel flex flex-col justify-between rounded-2xl p-5 transition hover:border-slate-500/70"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-600/80 bg-gradient-to-b from-slate-700/60 to-slate-950 font-mono text-sm font-bold text-white">
                      {peer.initials}
                      {peer.online && (
                        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#090d14] bg-emerald-400" />
                      )}
                    </div>
                    <div>
                      <h2 className="text-sm font-bold text-white">
                        {peer.name}
                      </h2>
                      <p className="font-mono text-[11px] text-slate-400">
                        {peer.university} • {peer.role}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 font-mono text-[10px] font-bold text-slate-200">
                    {peer.valuation}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-800/90 bg-[#05080f] p-3">
                  <div>
                    <p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
                      Supply
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-emerald-400">
                      {peer.offers}
                    </p>
                  </div>
                  <div className="border-l border-slate-800 pl-2.5">
                    <p className="font-mono text-[9px] uppercase tracking-widest text-slate-500">
                      Demand
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-sky-300">
                      {peer.wants}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between font-mono text-[10px] text-slate-400">
                    <span>COMPATIBILITY INDEX</span>
                    <span className="font-bold text-white">
                      {peer.matchScore}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-slate-300 to-emerald-400"
                      style={{ width: `${peer.matchScore}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setActivePeer(peer)}
                  className="flex-1 rounded-xl bg-white py-2.5 text-xs font-bold text-slate-950 transition hover:bg-slate-200"
                >
                  Open Comms
                </button>
                <button
                  type="button"
                  disabled={isRequested}
                  onClick={() => handleSwapRequest(peer)}
                  className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold transition ${
                    isRequested
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-slate-700 bg-slate-900 text-slate-100 hover:border-slate-400"
                  }`}
                >
                  {isRequested ? "SENT ✓" : "SWAP"}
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
