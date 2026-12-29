"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type SwapRecord = {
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

type FilterTab = "all" | "incoming" | "outgoing" | "pending";

function readSwaps(): SwapRecord[] {
  try {
    const raw = window.localStorage.getItem(SWAPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SwapRecord[];
    return parsed.map((item) => ({
      ...item,
      direction: item.direction ?? "outgoing",
      status: item.status ?? "Pending",
    }));
  } catch {
    return [];
  }
}

function getStatusClass(status: SwapRecord["status"]): string {
  if (status === "Accepted") {
    return "border-emerald-400/40 bg-emerald-500/15 text-emerald-300";
  }
  if (status === "Declined") {
    return "border-rose-400/40 bg-rose-500/15 text-rose-300";
  }
  return "border-purple-400/40 bg-purple-500/15 text-purple-300";
}

export default function SwapsPage() {
  const [records, setRecords] = useState<SwapRecord[]>([]);
  const [tab, setTab] = useState<FilterTab>("all");

  useEffect(() => {
    const sync = () => setRecords(readSwaps());
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener("skillswap:swaps-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("skillswap:swaps-updated", sync);
    };
  }, []);

  const persist = (next: SwapRecord[]) => {
    setRecords(next);
    try {
      window.localStorage.setItem(SWAPS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("skillswap:swaps-updated"));
    } catch {
      // Ignore storage errors
    }
  };

  const updateStatus = (id: string, status: SwapRecord["status"]) => {
    persist(records.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const removeRecord = (id: string) => {
    persist(records.filter((r) => r.id !== id));
  };

  const filtered = useMemo(() => {
    if (tab === "incoming") {
      return records.filter((r) => r.direction === "incoming");
    }
    if (tab === "outgoing") {
      return records.filter((r) => (r.direction ?? "outgoing") === "outgoing");
    }
    if (tab === "pending") {
      return records.filter((r) => r.status === "Pending");
    }
    return records;
  }, [records, tab]);

  const incomingCount = records.filter((r) => r.direction === "incoming").length;
  const outgoingCount = records.filter(
    (r) => (r.direction ?? "outgoing") === "outgoing"
  ).length;
  const pendingCount = records.filter((r) => r.status === "Pending").length;

  const tabs: { id: FilterTab; label: string }[] = [
    { id: "all", label: `All (${records.length})` },
    { id: "incoming", label: `Incoming (${incomingCount})` },
    { id: "outgoing", label: `Outgoing (${outgoingCount})` },
    { id: "pending", label: `Pending (${pendingCount})` },
  ];

  return (
    <div className="space-y-6">
      <section className="aurora-card rounded-3xl p-6 md:p-8">
        <h1 className="text-2xl font-extrabold text-[var(--text-main)]">
          Swap Requests
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Tumhari bheji aur aayi hui sab skill swap requests yahan live sync hoti hain.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                tab === t.id
                  ? "border-purple-400 bg-purple-500 text-white"
                  : "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="aurora-card flex flex-col items-center justify-center rounded-2xl p-8 text-center">
          <p className="text-sm font-semibold text-[var(--text-main)]">
            Is tab mein abhi koi swap request nahi hai.
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Explore Matches se naye peers ko swap request bhejein.
          </p>
          <Link
            href="/"
            className="btn-aurora-primary mt-4 rounded-xl px-4 py-2 text-xs font-bold transition hover:brightness-105"
          >
            Explore Matches
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((item) => {
            const directionLabel =
              item.direction === "incoming" ? "Incoming" : "Outgoing";

            return (
              <article
                key={item.id}
                className="aurora-card flex flex-col justify-between gap-4 rounded-2xl p-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-bold text-[var(--text-main)]">
                        {item.peerName}
                      </h2>
                      <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-muted)]">
                        {directionLabel}
                      </span>
                    </div>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${getStatusClass(item.status)}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)]">
                    {item.offers} ⇄ {item.wants} • {item.createdAt}
                  </p>
                </div>

                {item.status === "Pending" ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, "Accepted")}
                      className="flex-1 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950 transition hover:brightness-105"
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, "Declined")}
                      className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 text-xs font-semibold text-[var(--text-main)] transition hover:border-rose-400/50"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeRecord(item.id)}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
