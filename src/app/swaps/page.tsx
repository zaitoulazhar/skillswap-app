"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

type SwapStatus = "pending" | "accepted" | "declined" | "cancelled";
type SwapDirection = "incoming" | "outgoing";

type SwapRequest = {
  id: string;
  student_name: string;
  offered_skill: string;
  requested_skill: string;
  direction: SwapDirection;
  status: SwapStatus;
  note?: string;
  created_at: string;
};

const STORAGE_KEY = "skillswap_swaps_v1";

const INITIAL_SWAPS: SwapRequest[] = [
  {
    id: "swap-1",
    student_name: "Ali Raza",
    offered_skill: "UI/UX & Canva Posts",
    requested_skill: "Next.js Bug Fix",
    direction: "incoming",
    status: "pending",
    note: "Aaj shaam tak 3 carousel posts chahiye.",
    created_at: "10m ago",
  },
  {
    id: "swap-2",
    student_name: "Sara Khan",
    offered_skill: "Python Automation",
    requested_skill: "Landing Page Copy",
    direction: "outgoing",
    status: "accepted",
    note: "Script ready hai, copy share kar do.",
    created_at: "2h ago",
  },
  {
    id: "swap-3",
    student_name: "Usman Tariq",
    offered_skill: "Reels Editing",
    requested_skill: "Supabase Schema Help",
    direction: "incoming",
    status: "declined",
    note: "Abhi slot full hai.",
    created_at: "1d ago",
  },
];

function getSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export default function SwapsPage() {
  const [swaps, setSwaps] = useState<SwapRequest[]>(INITIAL_SWAPS);
  const [filter, setFilter] = useState<"all" | "incoming" | "outgoing" | "pending">("all");
  const [notice, setNotice] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    async function load() {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from("swap_requests")
          .select("*")
          .order("created_at", { ascending: false });

        if (active && !error && data && data.length > 0) {
          setSwaps(data as SwapRequest[]);
          setLoading(false);
          return;
        }
      }

      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (active && saved) {
          setSwaps(JSON.parse(saved) as SwapRequest[]);
        }
      } catch {
        // ignore storage error
      }
      if (active) setLoading(false);
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  async function updateStatus(id: string, nextStatus: SwapStatus) {
    const nextList = swaps.map((item) =>
      item.id === id ? { ...item, status: nextStatus } : item
    );
    setSwaps(nextList);
    setNotice(`Status "${nextStatus}" update ho gaya.`);

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // ignore
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("swap_requests").update({ status: nextStatus }).eq("id", id);
    }
  }

  const filtered = useMemo(() => {
    if (filter === "all") return swaps;
    if (filter === "pending") return swaps.filter((s) => s.status === "pending");
    return swaps.filter((s) => s.direction === filter);
  }, [swaps, filter]);

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-main)]">Swap Requests</h1>
            <p className="text-sm text-[var(--text-muted)]">
              Incoming aur outgoing skill swap requests manage karo.
            </p>
          </div>
          <Link
            href="/chat"
            className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Open Chat Board
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {(["all", "incoming", "outgoing", "pending"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`cursor-pointer rounded-lg px-3.5 py-1.5 text-sm capitalize border transition ${
                filter === tab
                  ? "border-[var(--accent)] bg-[var(--accent)] font-semibold text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {notice && (
          <div className="rounded-xl border border-[var(--accent)]/50 bg-[var(--accent)]/12 px-4 py-2.5 text-sm font-medium text-[var(--accent)]">
            {notice}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-[var(--text-muted)]">Load ho raha hai...</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-sm text-[var(--text-muted)]">
            Is filter mein koi swap request nahi hai.
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold text-lg text-[var(--text-main)]">
                      {item.student_name}
                    </h2>
                    <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-0.5 text-xs font-medium uppercase text-[var(--text-muted)]">
                      {item.direction}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium uppercase border ${
                        item.status === "accepted"
                          ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                          : item.status === "pending"
                          ? "border-[var(--accent)]/50 bg-[var(--accent)]/15 text-[var(--accent)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)]"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-muted)]">
                    Offer:{" "}
                    <span className="text-[var(--text-main)] font-medium">
                      {item.offered_skill}
                    </span>{" "}
                    &rarr; Need:{" "}
                    <span className="text-[var(--text-main)] font-medium">
                      {item.requested_skill}
                    </span>
                  </p>
                  {item.note && (
                    <p className="text-xs text-[var(--text-muted)]">{item.note}</p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {item.status === "pending" && item.direction === "incoming" && (
                    <>
                      <button
                        type="button"
                        onClick={() => updateStatus(item.id, "accepted")}
                        className="cursor-pointer rounded-lg bg-[var(--accent)] px-3 py-1.5 text-sm font-semibold text-white transition hover:opacity-90"
                      >
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStatus(item.id, "declined")}
                        className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--text-main)] transition hover:border-[var(--accent)]"
                      >
                        Decline
                      </button>
                    </>
                  )}
                  {item.status === "pending" && item.direction === "outgoing" && (
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, "cancelled")}
                      className="cursor-pointer rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-sm font-medium text-[var(--text-main)] transition hover:border-[var(--accent)]"
                    >
                      Cancel
                    </button>
                  )}
                  <Link
                    href={`/chat?swap=${encodeURIComponent(item.id)}&student=${encodeURIComponent(item.student_name)}`}
                    className="rounded-lg border border-[var(--accent)]/60 bg-[var(--accent)]/12 px-3 py-1.5 text-sm font-medium text-[var(--accent)] transition hover:bg-[var(--accent)] hover:text-white"
                  >
                    Chat
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
