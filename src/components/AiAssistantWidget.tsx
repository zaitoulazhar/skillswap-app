"use client";

import { useState, useRef, useEffect, type FormEvent } from "react";

type AiMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export function AiAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<AiMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Salam! Main SkillSwap AI Mentor hoon. Mujh se skill swap match, learning roadmap, ya kisi bhi skill ke baare mein poochein!",
    },
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendMessage = async (e: FormEvent) => {
    e.preventDefault();
    const clean = input.trim();
    if (!clean || loading) return;

    const userMsg: AiMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: clean,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    let userContext = "";
    try {
      const rawProfile = window.localStorage.getItem("skillswap_profile_v1");
      if (rawProfile) {
        const p = JSON.parse(rawProfile) as {
          name?: string;
          offeringSkill?: string;
          seekingSkill?: string;
        };
        userContext = `Name: ${p.name || "Student"}, Offering: ${p.offeringSkill || "N/A"}, Seeking: ${p.seekingSkill || "N/A"}`;
      }
    } catch {
      // Ignore storage errors
    }

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          history: nextMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          userContext,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content:
            res.ok && data.reply
              ? data.reply
              : `Error: ${data.error || "AI response failed."}`,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          content: "Network error — internet ya server check karein.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 flex h-[430px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-purple-400/45 bg-[var(--bg-card)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-gradient-to-r from-purple-600/25 to-sky-500/20 px-4 py-3">
            <div>
              <p className="text-xs font-extrabold text-[var(--text-main)]">
                SkillSwap AI Chatbot
              </p>
              <p className="text-[10px] text-emerald-400">
                Powered by OpenRouter • Online
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close AI Chatbot"
              className="rounded-lg px-2 py-1 text-xs font-bold text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)]"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 leading-relaxed ${
                    m.role === "user"
                      ? "btn-aurora-primary font-medium"
                      : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)]"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="text-[11px] font-medium text-purple-300">
                AI soch raha hai...
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={sendMessage}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="AI se kuch poochein..."
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-aurora-primary rounded-xl px-3.5 py-2 text-xs font-bold disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="btn-aurora-primary ml-auto flex items-center gap-2 rounded-full px-4 py-3 text-xs font-extrabold shadow-xl transition hover:scale-105"
      >
        <span>✨</span>
        <span>{open ? "Hide AI" : "Ask SkillSwap AI"}</span>
      </button>
    </div>
  );
}
