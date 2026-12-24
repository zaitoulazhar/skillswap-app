"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { VoiceMicButton } from "@/components/VoiceMicButton";

type SwapMessage = {
  id: string;
  sender_name: string;
  content: string;
  created_at: string;
};

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
const cleanSwapText = (text: string) =>
  text.replace(/^\[swap-[^\]]+\]\s*/i, ""); 

function ChatBoardContent() {
  const searchParams = useSearchParams();
  const swapId = searchParams.get("swap")?.trim() || "";
  const studentName = searchParams.get("student")?.trim() || "";

  const [messages, setMessages] = useState<SwapMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [senderName, setSenderName] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
useEffect(() => {
  const savedName = window.localStorage.getItem("skillswap_sender_name") || "";
  if (savedName) setSenderName(savedName);
}, []);

  useEffect(() => {
    if (!supabase) {
      setStatusMsg("Supabase env variables missing hain (.env.local check karo).");
      setLoading(false);
      return;
    }

    const client = supabase;
    let active = true;

    const loadMessages = async () => {
      const { data, error } = await client
        .from("swap_messages")
        .select("id, sender_name, content, created_at")
        .order("created_at", { ascending: true })
        .limit(100);

      if (!active) return;
      if (error) {
        setStatusMsg(`Load error: ${error.message}`);
      } else if (data) {
        setMessages(data);
      }
      setLoading(false);
    };

    loadMessages();

    const channel = client
      .channel("swap-messages-live")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "swap_messages" },
        (payload) => {
          const incoming = payload.new as SwapMessage;
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .subscribe();

    return () => {
      active = false;
      client.removeChannel(channel);
    };
  }, []);

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;
const name = senderName.trim();
if (!name) {
  setStatusMsg("Pehle apna naam likho.");
  return;
}

    if (!supabase) {
      setStatusMsg("Supabase connected nahi hai.");
      return;
    }

    setSending(true);
    setStatusMsg(null);

    const payloadContent = swapId ? `[${swapId}] ${clean}` : clean;

    const { error } = await supabase.from("swap_messages").insert({
      sender_name: senderName.trim() || "You",
      content: payloadContent,
    });

    setSending(false);

    if (error) {
      setStatusMsg(`Send error: ${error.message}`);
      return;
    }

    setDraft("");
  };

  return (
    <main className="mx-auto flex h-[calc(100vh-2rem)] w-full max-w-6xl flex-col gap-3.5 p-4 sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-5 py-3.5">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-base font-semibold text-[var(--text-main)]">
              SkillSwap Chat Board
            </h1>
            <span className="rounded-full border border-[var(--accent)]/45 bg-[var(--accent)]/12 px-2.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
              {swapId
                ? `Swap: ${swapId}${studentName ? ` • ${studentName}` : ""}`
                : "Global Demo Board"}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
          Roman Urdu / English voice input supported.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {swapId && (
            <Link
              href="/chat"
              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
            >
              All Chats
            </Link>
          )}
          <input
  type="text"
  value={senderName}
  placeholder="Apna naam likho..."
  onChange={(e) => {
    const val = e.target.value;
    setSenderName(val);
    window.localStorage.setItem("skillswap_sender_name", val);
  }}

            className="w-36 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
          />
        </div>
      </header>

      <section className="flex-1 space-y-3 overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5">
        {loading ? (
          <p className="text-sm text-[var(--text-muted)]">Messages load ho rahe hain...</p>
        ) : messages.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            Abhi koi message nahi hai. Neeche likho ya mic dabao.
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span className="font-semibold text-[var(--accent)]">
                  {msg.sender_name}
                </span>
                <span>
                  {new Date(msg.created_at).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-main)]">
                {cleanSwapText(msg.content)}

              </p>
            </div>
          ))
        )}
      </section>

      {statusMsg && (
        <p className="rounded-xl border border-[var(--accent)]/50 bg-[var(--bg-card)] px-3.5 py-2 text-xs font-medium text-[var(--accent)]">
          {statusMsg}
        </p>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void sendMessage(draft);
        }}
        className="flex items-center gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-2.5"
      >
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            swapId
              ? `${studentName || swapId} ke swap ke liye message likho...`
              : "Message likho ya side wale mic se bolo..."
          }
          className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--accent)]"
        />

        <VoiceMicButton
          defaultLang="ur-PK"
          disabled={sending}
          onText={(spoken) =>
            setDraft((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken))
          }
        />

        <button
          type="submit"
          disabled={sending || !draft.trim()}
          className="cursor-pointer rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:bg-[var(--accent)]/45 disabled:text-white/80 disabled:opacity-100"
        >
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </main>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex h-[calc(100vh-2rem)] w-full max-w-6xl items-center justify-center p-6 text-sm text-[var(--text-muted)]">
          Chat load ho raha hai...
        </main>
      }
    >
      <ChatBoardContent />
    </Suspense>
  );
}
