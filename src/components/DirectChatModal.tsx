"use client";

import { useEffect, useRef, useState } from "react";

export type DirectChatPeer = {
  id: string;
  name: string;
  initials: string;
  university: string;
  role: string;
  offers: string;
  wants: string;
  online: boolean;
};

type ChatMessage = {
  id: string;
  sender: "me" | "peer";
  text: string;
  time: string;
};

const STORAGE_PREFIX = "skillswap_dm_v1_";

function formatNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DirectChatModal({
  peer,
  onClose,
}: {
  peer: DirectChatPeer | null;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!peer) return;

    const storageKey = `${STORAGE_PREFIX}${peer.id}`;
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        setMessages(JSON.parse(raw) as ChatMessage[]);
        return;
      }
    } catch {
      // Ignore storage read errors
    }

    const starter: ChatMessage[] = [
      {
        id: `init-${peer.id}`,
        sender: "peer",
        text: `Hey! Saw we match on ${peer.offers} ⇄ ${peer.wants}. Want to plan a quick swap?`,
        time: "Now",
      },
    ];
    setMessages(starter);
  }, [peer]);

  useEffect(() => {
    if (!peer || messages.length === 0) return;
    try {
      window.localStorage.setItem(
        `${STORAGE_PREFIX}${peer.id}`,
        JSON.stringify(messages)
      );
    } catch {
      // Ignore storage write errors
    }
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, peer]);

  if (!peer) return null;

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;

    const newMsg: ChatMessage = {
      id: `${Date.now()}`,
      sender: "me",
      text: clean,
      time: formatNow(),
    };

    setMessages((prev) => [...prev, newMsg]);
    setDraft("");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
      <button
        type="button"
        aria-label="Close direct chat"
        className="flex-1 cursor-default"
        onClick={onClose}
      />

      <div className="flex h-dvh w-full max-w-md flex-col border-l border-[var(--border-strong)] bg-[var(--bg-sidebar)] shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7c5cff]/35 to-[#38bdf8]/25 text-sm font-bold text-[#c4b5fd] ring-1 ring-white/10">
              {peer.initials}
              {peer.online && (
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--bg-card)] bg-emerald-400" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-bold text-[var(--text-main)]">
                  {peer.name}
                </h3>
                <span className="shrink-0 rounded-full border border-[#7c5cff]/30 bg-[#7c5cff]/10 px-2 py-0.5 text-[10px] font-semibold text-[#c4b5fd]">
                  Private DM
                </span>
              </div>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {peer.university} • {peer.role}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            ✕
          </button>
        </div>

        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/70 px-5 py-2.5 text-[11px] text-[var(--text-muted)]">
          <span className="font-semibold text-emerald-400">Offers:</span>{" "}
          {peer.offers} <span className="mx-1.5 text-white/25">⇄</span>{" "}
          <span className="font-semibold text-[#a78bfa]">Wants:</span>{" "}
          {peer.wants}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {messages.map((m) => {
            const isMe = m.sender === "me";
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[84%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${
                    isMe
                      ? "bg-gradient-to-r from-[#7c5cff] to-[#6344f5] text-white shadow-[0_8px_20px_-8px_rgba(124,92,255,0.75)]"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)]"
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[var(--text-muted)]">
                  {isMe ? "You" : peer.name.split(" ")[0]} • {m.time}
                </span>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={sendMessage}
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={`Message ${peer.name.split(" ")[0]} privately...`}
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[#7c5cff] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-[#7c5cff] to-[#6344f5] px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:brightness-110"
            >
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
