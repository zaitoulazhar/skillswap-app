"use client";

import { useEffect, useState } from "react";
import {
  DirectChatModal,
  type DirectChatPeer,
} from "@/components/DirectChatModal";

type MatchItem = DirectChatPeer & {
  matchScore: number;
  avatarUrl: string;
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
const LOGO_SRC = "/skillswap-logo.jfif";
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
    avatarUrl: "/avatars/ayesha-ai.jpg",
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
    avatarUrl: "/avatars/bilal-ai.jpg",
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
    avatarUrl: "/avatars/sara-ai.jpg",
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
    avatarUrl: "/avatars/hamza-ai.jpg",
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
    avatarUrl: "/avatars/zoya-ai.jpg",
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
    avatarUrl: "/avatars/usman-ai.jpg",
  },
];

export default function HomePage() {
  const [query, setQuery] = useState("");
  const [activePeer, setActivePeer] = useState<DirectChatPeer | null>(null);
  const [requestedIds, setRequestedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [brokenAvatars, setBrokenAvatars] = useState<Record<string, boolean>>({});
  const [logoFailed, setLogoFailed] = useState(false);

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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-[#09131d] shadow-md">
            {!logoFailed ? (
              <img
                src={LOGO_SRC}
                alt="SkillSwap Ai logo"
                onError={() => setLogoFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-black text-white">S</span>
            )}
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-main)]">
              Explore Matches
            </h1>
            <p className="text-xs font-medium text-[#c4b5fd]">{TAGLINE}</p>
          </div>
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Skill ya naam search karein..."
          className="w-full max-w-xs rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2 text-sm text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
        />
      </div>

      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-300">
          {notice}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((peer) => {
          const isRequested = requestedIds.includes(peer.id);
          const hasImage = !brokenAvatars[peer.id];

          return (
            <div
              key={peer.id}
              className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--accent-soft)] text-xs font-bold text-[#c4b5fd]">
                    {hasImage ? (
                      <img
                        src={peer.avatarUrl}
                        alt={peer.name}
                        onError={() =>
                          setBrokenAvatars((prev) => ({
                            ...prev,
                            [peer.id]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      peer.initials
                    )}
                    {peer.online && (
                      <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-card)] bg-emerald-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-main)]">
                      {peer.name}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {peer.university}
                    </p>
                  </div>
                </div>
                <span className="rounded-lg bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                  {peer.matchScore}%
                </span>
              </div>

              <p className="text-xs text-[var(--text-muted)]">
                <span className="text-emerald-400">{peer.offers}</span> ⇄{" "}
                <span className="text-[#c4b5fd]">{peer.wants}</span>
              </p>

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActivePeer(peer)}
                  className="flex-1 rounded-xl bg-[var(--accent)] py-2 text-xs font-semibold text-white transition hover:opacity-90"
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
                      : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)] hover:border-[var(--accent)]"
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
