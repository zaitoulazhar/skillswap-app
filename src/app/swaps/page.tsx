"use client";

import { useState } from "react";

const tabs = ["All", "Incoming", "Outgoing", "Pending"] as const;

export default function SwapsPage() {
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("All");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="border-b border-[var(--border-subtle)] pb-4">
        <h1 className="text-2xl font-bold text-[var(--text-main)]">
          Swap Requests
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Incoming aur outgoing skill swap requests yahan manage karein.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => {
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                active
                  ? "bg-[#7c5cff] text-white"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 text-sm text-[var(--text-muted)]">
        {activeTab} swap requests yahan nazar aayengi.
      </div>
    </div>
  );
}
