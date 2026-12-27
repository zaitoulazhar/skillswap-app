"use client";

import { useEffect, useState } from "react";
import { VoiceMessageBubble } from "@/components/VoiceMessageBubble";

type BoardMessage = {
  id: string;
  sender: "me" | "peer";
  author: string;
  text: string;
  time: string;
  audioUrl?: string;
  durationSec?: number;
};

const BOARD_STORAGE_KEY = "skillswap_chat_board_v1";
const DM_PREFIX = "skillswap_dm_v1_";

function formatNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function readDisplayName(): string {
  try {
    for (const key of ["skillswap_profile", "skillswap_profile_v1"]) {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      if (typeof parsed.displayName === "string" && parsed.displayName.trim()) {
        return parsed.displayName.trim();
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return "You";
}

export default function ChatBoardPage() {
  const [messages, setMessages] = useState<BoardMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [authorName, setAuthorName] = useState("You");

  useEffect(() => {
    setAuthorName(readDisplayName());
    try {
      const raw = window.localStorage.getItem(BOARD_STORAGE_KEY);
      if (raw) {
        setMessages(JSON.parse(raw) as BoardMessage[]);
      }
    } catch {
      // Ignore invalid JSON
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage write errors
    }
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;

    const item: BoardMessage = {
      id: `${Date.now()}`,
      sender: "me",
      author: authorName,
      text: clean,
      time: formatNow(),
    };

    setMessages((prev) => [...prev, item]);
    setDraft("");
  };

  const handleClearAllChats = () => {
    setMessages([]);
    try {
      window.localStorage.removeItem(BOARD_STORAGE_KEY);
      const keysToRemove: string[] = [];
      for (let i = 0; i < window.localStorage.length; i += 1) {
        const key = window.localStorage.key(i);
        if (key && key.startsWith(DM_PREFIX)) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-7rem)] max-w-4xl flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <div>
          <h1 className="text-lg font-bold text-[var(--text-main)]">Chat Board</h1>
          <p className="text-xs text-[var(--text-muted)]">
            Koi hardcoded purani chat load nahi hoti; yahan sirf tumhare naye messages aate hain.
          </p>
        </div>

        <button
          type="button"
          onClick={handleClearAllChats}
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
        >
          Clear All Chats
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-[var(--text-muted)]">
            Chat Board bilkul khaali hai. Koi purani chat show nahi hogi.
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.sender === "me";
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${
                    isMe
                      ? "bg-gradient-to-r from-[#7c5cff] to-[#6344f5] text-white"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)]"
                  }`}
                >
                  {m.audioUrl || m.durationSec ? (
                    <VoiceMessageBubble
                      audioUrl={m.audioUrl}
                      durationSec={m.durationSec ?? 4}
                      transcript={m.text}
                      isMe={isMe}
                    />
                  ) : (
                    m.text
                  )}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[var(--text-muted)]">
                  {m.author} • {m.time}
                </span>
              </div>
            );
          })
        )}
      </div>

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-[var(--border-subtle)] p-4"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Naya message likho..."
          className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[#7c5cff] focus:outline-none"
        />
        <button
          type="submit"
          className="rounded-xl bg-gradient-to-r from-[#7c5cff] to-[#6344f5] px-5 py-2.5 text-xs font-semibold text-white transition hover:brightness-110"
        >
          Send
        </button>
      </form>
    </div>
  );
}
