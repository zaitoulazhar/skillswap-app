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
  direction?: "incoming" | "outgoing";
  status: "Pending" | "Accepted" | "Declined";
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

function dedupeSwaps(records: SwapRequestRecord[]): SwapRequestRecord[] {
  const seen = new Set<string>();
  const out: SwapRequestRecord[] = [];
  for (const r of records) {
    const key = `${r.peerId}|${r.offers.toLowerCase()}|${r.wants.toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({
      ...r,
      direction: r.direction ?? "outgoing",
      status: r.status ?? "Pending",
    });
  }
  return out;
}

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [onlyOnline, setOnlyOnline] = useState(false);
  const [activePeer, setActivePeer] = useState<DirectChatPeer | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const syncRequested = () => {
      try {
        const raw = window.localStorage.getItem(SWAPS_KEY);
        if (!raw) {
          setRequestedIds([]);
          return;
        }
        const saved = dedupeSwaps(JSON.parse(raw) as SwapRequestRecord[]);
        window.localStorage.setItem(SWAPS_KEY, JSON.stringify(saved));
        setRequestedIds(saved.map((item) => item.peerId));
      } catch {
        // Ignore storage read errors
      }
    };

    syncRequested();
    window.addEventListener("skillswap:swaps-updated", syncRequested);
    window.addEventListener("storage", syncRequested);
    return () => {
      window.removeEventListener("skillswap:swaps-updated", syncRequested);
      window.removeEventListener("storage", syncRequested);
    };
  }, []);

  const handleSwapRequest = (peer: MatchItem) => {
    if (requestedIds.includes(peer.id)) return;

    try {
      const raw = window.localStorage.getItem(SWAPS_KEY);
      const existing = raw ? (JSON.parse(raw) as SwapRequestRecord[]) : [];
      const key = `${peer.id}|${peer.offers.toLowerCase()}|${peer.wants.toLowerCase()}`;
      const alreadyExists = existing.some(
        (r) =>
          `${r.peerId}|${r.offers.toLowerCase()}|${r.wants.toLowerCase()}` ===
          key
      );

      if (alreadyExists) {
        setRequestedIds((prev) =>
          prev.includes(peer.id) ? prev : [...prev, peer.id]
        );
        setNotice(`${peer.name} ki swap request pehle se maujood hai.`);
        window.setTimeout(() => setNotice(null), 2400);
        return;
      }

      const nextRecord: SwapRequestRecord = {
        id: `swap-${Date.now()}`,
        peerId: peer.id,
        peerName: peer.name,
        offers: peer.offers,
        wants: peer.wants,
        direction: "outgoing",
        status: "Pending",
        createdAt: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      const cleaned = dedupeSwaps([nextRecord, ...existing]);
      window.localStorage.setItem(SWAPS_KEY, JSON.stringify(cleaned));
      setRequestedIds(cleaned.map((item) => item.peerId));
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
          .includes(query.trim().toLowerCase());
      }),
    [query, onlyOnline]
  );

  const avgMatch = Math.round(
    matches.reduce((acc, item) => acc + item.matchScore, 0) / matches.length
  );
  const onlineCount = matches.filter((item) => item.online).length;

  return (
    <div className="space-y-6">
      <section className="aurora-card relative overflow-hidden rounded-3xl border border-purple-400/35 bg-gradient-to-br from-purple-600/15 via-[var(--bg-card)] to-sky-500/10 p-6 md:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="hidden rounded-2xl border border-purple-400/35 bg-purple-500/10 p-2 sm:block">
              <BrandLogo
                sizeClass="h-14 w-14"
                priorityLabel="SkillSwap AI logo"
              />
            </div>
            <div className="space-y-1.5">
              <span className="inline-flex rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-0.5 text-[11px] font-semibold text-sky-400">
                {TAGLINE}
              </span>
              <h1 className="text-2xl font-extrabold tracking-tight text-[var(--text-main)] sm:text-3xl">
                Explore Matches
              </h1>
              <p className="max-w-2xl text-sm text-[var(--text-muted)]">
                Verified builders aur university talent ke saath direct skill
                exchange — high-trust matching, zero cash friction.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center lg:w-[390px]">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Skill, university ya naam..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setOnlyOnline((prev) => !prev)}
              className={`shrink-0 rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                onlyOnline
                  ? "border-purple-400 bg-purple-500 text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)] hover:border-purple-400/45"
              }`}
            >
              {onlyOnline ? "Online ✓" : "All"}
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
            <p className="text-xs text-[var(--text-muted)]">Matches</p>
            <p className="mt-1 text-xl font-extrabold text-[var(--text-main)]">
              {matches.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
            <p className="text-xs text-[var(--text-muted)]">Online Now</p>
            <p className="mt-1 text-xl font-extrabold text-emerald-400">
              {onlineCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
            <p className="text-xs text-[var(--text-muted)]">Avg Match</p>
            <p className="mt-1 text-xl font-extrabold text-sky-400">
              {avgMatch}%
            </p>
          </div>
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
            <p className="text-xs text-[var(--text-muted)]">Requests Sent</p>
            <p className="mt-1 text-xl font-extrabold text-[var(--text-main)]">
              {requestedIds.length}
            </p>
          </div>
        </div>
      </section>

      {notice && (
        <div className="rounded-xl border border-purple-400/45 bg-purple-500/15 px-4 py-2.5 text-xs font-semibold text-purple-300">
          {notice}
        </div>
      )}

      {visible.length === 0 ? (
        <div className="aurora-card flex flex-col items-center justify-center rounded-2xl p-8 text-center">
          <p className="text-sm font-bold text-[var(--text-main)]">
            Koi matching peer nahi mila
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Search keyword change karein ya filter reset karke saare peers dekhein.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOnlyOnline(false);
            }}
            className="btn-aurora-primary mt-4 rounded-xl px-4 py-2 text-xs font-bold transition hover:brightness-105"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((peer) => {
            const isRequested = requestedIds.includes(peer.id);

            return (
              <article
                key={peer.id}
                className="aurora-card flex flex-col justify-between rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-purple-400/55"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-400/40 bg-gradient-to-br from-purple-500/25 to-sky-500/15 text-xs font-extrabold text-purple-100">
                        {peer.initials}
                        {peer.online && (
                          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-card)] bg-emerald-400" />
                        )}
                      </div>
                      <div>
                        <h2 className="text-sm font-bold text-[var(--text-main)]">
                          {peer.name}
                        </h2>
                        <p className="text-xs text-[var(--text-muted)]">
                          {peer.university} • {peer.role}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-lg border border-purple-400/40 bg-purple-500/15 px-2 py-0.5 text-xs font-bold text-purple-300">
                      {peer.matchScore}%
                    </span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-emerald-400">
                      {peer.offers}
                    </span>
                    <span className="text-[var(--text-muted)]">⇄</span>
                    <span className="font-semibold text-sky-400">
                      {peer.wants}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActivePeer(peer)}
                    className="btn-aurora-primary flex-1 rounded-xl py-2 text-xs font-bold transition hover:brightness-105"
                  >
                    Message
                  </button>
                  <button
                    type="button"
                    disabled={isRequested}
                    onClick={() => handleSwapRequest(peer)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      isRequested
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-300"
                        : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)] hover:border-purple-400/50"
                    }`}
                  >
                    {isRequested ? "Requested ✓" : "Swap"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <DirectChatModal peer={activePeer} onClose={() => setActivePeer(null)} />
    </div>
  );
}
