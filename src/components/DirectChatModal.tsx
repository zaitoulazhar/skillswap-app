"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";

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

type DirectMessage = {
  id: string;
  sender: "me" | "peer";
  text: string;
  time: string;
};

type DirectChatModalProps = {
  peer: DirectChatPeer | null;
  onClose: () => void;
};

const DM_PREFIX = "skillswap_dm_v1_";

function formatNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DirectChatModal({ peer, onClose }: DirectChatModalProps) {
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!peer) return;
    try {
      const raw = window.localStorage.getItem(`${DM_PREFIX}${peer.id}`);
      if (raw) {
        setMessages(JSON.parse(raw) as DirectMessage[]);
      } else {
        setMessages([
          {
            id: "welcome",
            sender: "peer",
            text: `Salam! Main ${peer.offers} mein madad kar sakta hoon, aur mujhe ${peer.wants} seekhna hai.`,
            time: formatNow(),
          },
        ]);
      }
    } catch {
      setMessages([]);
    }
  }, [peer]);

  useEffect(() => {
    if (!peer) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [peer, onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, peer]);

  if (!peer) return null;

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;

    const next: DirectMessage[] = [
      ...messages,
      {
        id: `${Date.now()}`,
        sender: "me",
        text: clean,
        time: formatNow(),
      },
    ];

    setMessages(next);
    setDraft("");

    try {
      window.localStorage.setItem(`${DM_PREFIX}${peer.id}`, JSON.stringify(next));
    } catch {
      // Ignore storage write errors
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <aside
        aria-label={`Direct messages with ${peer.name}`}
        className="aurora-card flex h-dvh w-full max-w-md flex-col rounded-none border-y-0 border-r-0 border-l border-purple-400/40 pb-[env(safe-area-inset-bottom)] sm:rounded-l-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-400/40 bg-purple-500/20 text-xs font-extrabold text-purple-100">
              {peer.initials}
              {peer.online && (
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--bg-card)] bg-emerald-400" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-[var(--text-main)]">
                {peer.name}
              </h2>
              <p className="truncate text-[11px] text-[var(--text-muted)]">
                {peer.university} • {peer.offers} ⇄ {peer.wants}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close direct message drawer"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-2.5 overflow-y-auto overscroll-contain px-5 py-4">
          {messages.map((m) => {
            const isMe = m.sender === "me";
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[84%] break-words rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    isMe
                      ? "btn-aurora-primary bg-gradient-to-r from-purple-500 to-sky-400 font-semibold text-slate-950"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)]"
                  }`}
                >
                  {m.text}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[var(--text-muted)]">
                  {m.time}
                </span>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2 border-t border-[var(--border-subtle)] p-4"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`${peer.name} ko DM likhein...`}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none"
          />
          <button
            type="submit"
            className="btn-aurora-primary shrink-0 rounded-xl bg-gradient-to-r from-purple-500 to-sky-400 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-105"
          >
            Send
          </button>
        </form>
      </aside>
    </div>
  );
}
