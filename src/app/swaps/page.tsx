"use client";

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

  const updateStatus = (id: string, status: SwapRecord["status"]) => {
    const next = records.map((r) => (r.id === id ? { ...r, status } : r));
    setRecords(next);
    try {
      window.localStorage.setItem(SWAPS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("skillswap:swaps-updated"));
    } catch {
      // Ignore storage errors
    }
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

  const tabs: { id: FilterTab; label: string }[] = [
    { id: "all", label: `All (${records.length})` },
    {
      id: "incoming",
      label: `Incoming (${records.filter((r) => r.direction === "incoming").length})`,
    },
    {
      id: "outgoing",
      label: `Outgoing (${records.filter((r) => (r.direction ?? "outgoing") === "outgoing").length})`,
    },
    {
      id: "pending",
      label: `Pending (${records.filter((r) => r.status === "Pending").length})`,
    },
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
        <div className="aurora-card rounded-2xl p-8 text-center text-sm text-[var(--text-muted)]">
          Is tab mein abhi koi swap request nahi hai. Explore Matches se request bhejein.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="aurora-card flex flex-col justify-between gap-4 rounded-2xl p-5"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--text-main)]">
                    {item.peerName}
                  </h2>
                  <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[11px] font-semibold text-purple-200">
                    {item.status}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {item.offers} ⇄ {item.wants} • {item.createdAt}
                </p>
              </div>

              {item.status === "Pending" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => updateStatus(item.id, "Accepted")}
                    className="flex-1 rounded-xl bg-emerald-500 py-2 text-xs font-bold text-slate-950"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => updateStatus(item.id, "Declined")}
                    className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] py-2 text-xs font-semibold text-[var(--text-main)]"
                  >
                    Decline
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
