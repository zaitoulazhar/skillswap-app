"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { VoiceMessageBubble } from "@/components/VoiceMessageBubble";

type BoardMessage = {
  id: string;
  sender: "me" | "peer";
  author: string;
  text: string;
  time: string;
  edited?: boolean;
  audioUrl?: string;
  durationSec?: number;
};

type DbMessage = {
  id: string;
  room: string;
  sender: string;
  body: string;
  created_at: string;
};

const BOARD_STORAGE_KEY = "skillswap_chat_board_v1";
const DM_PREFIX = "skillswap_dm_v1_";
const UNREAD_KEY = "skillswap_unread_chat_v1";

function formatNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatIsoTime(iso?: string) {
  if (!iso) return formatNow();
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return formatNow();
  return d.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function readDisplayName(): string {
  try {
    for (const key of ["skillswap_profile_v1", "skillswap_profile"]) {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const candidate =
        typeof parsed.name === "string"
          ? parsed.name
          : typeof parsed.displayName === "string"
            ? parsed.displayName
            : "";
      if (candidate.trim()) {
        return candidate.trim();
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return "You";
}

function mapDbRowToBoardMessage(
  row: DbMessage,
  currentAuthor: string
): BoardMessage {
  const isMe =
    row.sender.trim().toLowerCase() === currentAuthor.trim().toLowerCase();
  return {
    id: row.id,
    sender: isMe ? "me" : "peer",
    author: row.sender,
    text: row.body,
    time: formatIsoTime(row.created_at),
  };
}

export default function ChatBoardPage() {
  const [messages, setMessages] = useState<BoardMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [authorName, setAuthorName] = useState("You");
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [dbStatus, setDbStatus] = useState<"connecting" | "live" | "offline">(
    "connecting"
  );

  const listRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordSecondsRef = useRef(0);
  const authorRef = useRef("You");

  useEffect(() => {
    const syncName = () => {
      const name = readDisplayName();
      authorRef.current = name;
      setAuthorName(name);
    };
    syncName();

    try {
      window.localStorage.setItem(UNREAD_KEY, "0");
      window.dispatchEvent(new Event("skillswap:chat-unread-updated"));
      const raw = window.localStorage.getItem(BOARD_STORAGE_KEY);
      if (raw) {
        setMessages(JSON.parse(raw) as BoardMessage[]);
      }
    } catch {
      // Ignore invalid JSON
    }

    let cancelled = false;

    const loadFromBackend = async () => {
      try {
        const res = await fetch("/api/messages", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load messages");
        const data = (await res.json()) as { messages?: DbMessage[] };
        if (cancelled) return;

        if (Array.isArray(data.messages)) {
          setMessages(
            data.messages.map((row) =>
              mapDbRowToBoardMessage(row, authorRef.current)
            )
          );
        }
        setDbStatus("live");
      } catch {
        if (!cancelled) setDbStatus("offline");
      }
    };

    void loadFromBackend();

    const channel = supabase
      .channel("board-live")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: "room=eq.board",
        },
        (payload) => {
          const row = payload.new as DbMessage;
          if (!row?.id) return;
          setMessages((prev) => {
            if (prev.some((m) => m.id === row.id)) return prev;
            return [...prev, mapDbRowToBoardMessage(row, authorRef.current)];
          });
          requestAnimationFrame(() =>
            endRef.current?.scrollIntoView({ behavior: "smooth" })
          );
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setDbStatus("live");
        }
      });

    window.addEventListener("skillswap:profile-updated", syncName);
    window.addEventListener("storage", syncName);
    return () => {
      cancelled = true;
      void supabase.removeChannel(channel);
      window.removeEventListener("skillswap:profile-updated", syncName);
      window.removeEventListener("storage", syncName);
    };
  }, []);

  useEffect(() => {
    try {
      const serializable = messages.map(({ audioUrl: _blob, ...rest }) => rest);
      window.localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage write errors
    }
  }, [messages]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpenId(null);
        setEditingId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
    };
  }, []);

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    endRef.current?.scrollIntoView({ behavior });
    setShowScrollDown(false);
  };

  const handleScroll = () => {
    const el = listRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 120);
  };

  const pushToBackend = async (text: string, tempId: string) => {
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: authorName,
          message: text,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { message?: DbMessage };
      if (!data.message?.id) return;

      const saved = mapDbRowToBoardMessage(data.message, authorName);
      setMessages((prev) => {
        const withoutDuplicate = prev.filter(
          (m) => m.id !== data.message!.id && m.id !== tempId
        );
        return [...withoutDuplicate, saved];
      });
      setDbStatus("live");
    } catch {
      setDbStatus("offline");
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean) return;

    const tempId = `temp-${Date.now()}`;
    const item: BoardMessage = {
      id: tempId,
      sender: "me",
      author: authorName,
      text: clean,
      time: formatNow(),
    };

    setMessages((prev) => [...prev, item]);
    setDraft("");
    requestAnimationFrame(() => scrollToBottom("smooth"));
    void pushToBackend(clean, tempId);
  };

  const appendVoiceMessage = (audioUrl?: string, durationSec = 4) => {
    const spoken = draft.trim() || "Voice note bheja gaya hai.";
    const tempId = `temp-voice-${Date.now()}`;
    const item: BoardMessage = {
      id: tempId,
      sender: "me",
      author: authorName,
      text: spoken,
      time: formatNow(),
      audioUrl,
      durationSec,
    };

    setMessages((prev) => [...prev, item]);
    setDraft("");
    requestAnimationFrame(() => scrollToBottom("smooth"));
    void pushToBackend(`🎤 ${spoken}`, tempId);
  };

  const stopRecordingTimer = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
  };

  const toggleRecording = async () => {
    if (recording) {
      stopRecordingTimer();
      const duration = Math.max(1, recordSecondsRef.current);
      setRecording(false);
      setRecordSeconds(0);
      recordSecondsRef.current = 0;

      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      } else {
        appendVoiceMessage(undefined, duration);
      }
      return;
    }

    try {
      if (
        typeof navigator !== "undefined" &&
        navigator.mediaDevices?.getUserMedia &&
        typeof MediaRecorder !== "undefined"
      ) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        chunksRef.current = [];
        recorderRef.current = recorder;

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) chunksRef.current.push(event.data);
        };

        recorder.onstop = () => {
          stream.getTracks().forEach((track) => track.stop());
          const blob = new Blob(chunksRef.current, { type: "audio/webm" });
          const audioUrl = blob.size > 0 ? URL.createObjectURL(blob) : undefined;
          const duration = Math.max(1, recordSecondsRef.current || 3);
          appendVoiceMessage(audioUrl, duration);
        };

        recorder.start();
        setRecording(true);
        setRecordSeconds(0);
        recordSecondsRef.current = 0;
        recordTimerRef.current = window.setInterval(() => {
          recordSecondsRef.current += 1;
          setRecordSeconds(recordSecondsRef.current);
        }, 1000);
        return;
      }
    } catch {
      // Fallback if mic permission is denied or unavailable
    }

    setRecording(true);
    setRecordSeconds(0);
    recordSecondsRef.current = 0;
    recordTimerRef.current = window.setInterval(() => {
      recordSecondsRef.current += 1;
      setRecordSeconds(recordSecondsRef.current);
    }, 1000);
  };

  const startEdit = (msg: BoardMessage) => {
    setEditingId(msg.id);
    setEditDraft(msg.text);
    setMenuOpenId(null);
  };

  const saveEdit = async (id: string) => {
    const clean = editDraft.trim();
    if (!clean) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, text: clean, edited: true } : m))
    );
    setEditingId(null);
    setEditDraft("");

    if (!id.startsWith("temp-")) {
      await supabase.from("messages").update({ body: clean }).eq("id", id);
    }
  };

  const deleteMessage = async (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    setMenuOpenId(null);
    if (editingId === id) {
      setEditingId(null);
      setEditDraft("");
    }

    if (!id.startsWith("temp-")) {
      await supabase.from("messages").delete().eq("id", id);
    }
  };

  const handleClearAllChats = async () => {
    setMessages([]);
    setMenuOpenId(null);
    setEditingId(null);
    try {
      window.localStorage.removeItem(BOARD_STORAGE_KEY);
      window.localStorage.setItem(UNREAD_KEY, "0");
      window.dispatchEvent(new Event("skillswap:chat-unread-updated"));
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

    await supabase.from("messages").delete().eq("room", "board");
  };

  return (
    <div className="relative mx-auto flex h-[calc(100dvh-10.5rem)] min-h-[460px] max-w-4xl flex-col rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] md:h-[calc(100dvh-7rem)]">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-[var(--text-main)]">
              Chat Board
            </h1>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                dbStatus === "live"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : dbStatus === "connecting"
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-rose-500/15 text-rose-300"
              }`}
            >
              {dbStatus === "live"
                ? "● Supabase Live"
                : dbStatus === "connecting"
                  ? "Connecting..."
                  : "Local Fallback"}
            </span>
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Yahan message type karein, voice note bhejein ya chat manage karein.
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

      <div
        ref={listRef}
        onScroll={handleScroll}
        className="relative flex-1 space-y-3 overflow-y-auto px-5 py-4"
      >
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-sm text-[var(--text-muted)]">
            Yahan message shuru karein ya voice note bhejein.
          </div>
        ) : (
          messages.map((m) => {
            const isMe = m.sender === "me";
            const isEditing = editingId === m.id;
            const isMenuOpen = menuOpenId === m.id;
            const isVoice = Boolean(m.audioUrl || m.durationSec);

            return (
              <div
                key={m.id}
                className={`group flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div className="relative flex max-w-[82%] items-start gap-1.5">
                  {isMe && !isEditing && (
                    <div className="relative mt-1">
                      <button
                        type="button"
                        aria-label="Message options"
                        onClick={() =>
                          setMenuOpenId((prev) => (prev === m.id ? null : m.id))
                        }
                        className="rounded-lg px-1.5 py-1 text-xs text-[var(--text-muted)] opacity-80 transition hover:bg-[var(--bg-elevated)] hover:text-[var(--text-main)] group-hover:opacity-100"
                      >
                        ⋮
                      </button>

                      {isMenuOpen && (
                        <div className="absolute right-0 top-7 z-20 w-28 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-1 shadow-xl">
                          <button
                            type="button"
                            onClick={() => startEdit(m)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-elevated)]"
                          >
                            ✎ Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteMessage(m.id)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-rose-300 hover:bg-rose-500/15"
                          >
                            🗑 Delete
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {isEditing ? (
                    <div className="w-64 space-y-2 rounded-2xl border border-purple-400/50 bg-[var(--bg-elevated)] p-3">
                      <input
                        type="text"
                        value={editDraft}
                        onChange={(e) => setEditDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            saveEdit(m.id);
                          }
                        }}
                        className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1.5 text-xs text-[var(--text-main)] focus:border-purple-400 focus:outline-none"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-[11px] text-[var(--text-muted)]"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => saveEdit(m.id)}
                          className="btn-aurora-primary rounded-lg px-2.5 py-1 text-[11px] font-bold"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      className={`min-w-52 rounded-2xl px-4 py-2.5 text-sm ${
                        isMe
                          ? "btn-aurora-primary font-medium"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-main)]"
                      }`}
                    >
                      {isVoice ? (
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
                  )}
                </div>

                <span className="mt-1 px-1 text-[10px] text-[var(--text-muted)]">
                  {m.author} • {m.time}
                  {m.edited ? " • edited" : ""}
                </span>
              </div>
            );
          })
        )}
        <div ref={endRef} />
      </div>

      {showScrollDown && (
        <button
          type="button"
          aria-label="Scroll to latest message"
          onClick={() => scrollToBottom("smooth")}
          className="absolute bottom-24 right-6 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-purple-400/50 bg-[var(--bg-card)] text-sm font-bold text-purple-300 shadow-lg transition hover:bg-purple-500 hover:text-slate-950"
        >
          ↓
        </button>
      )}

      <form
        onSubmit={handleSend}
        className="flex items-center gap-2 border-t border-[var(--border-subtle)] p-4"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            recording
              ? `Recording... ${recordSeconds}s (bhejne ke liye mic dabayein)`
              : "Yahan message type karein..."
          }
          className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-purple-400 focus:outline-none"
        />
        <button
          type="button"
          onClick={toggleRecording}
          aria-label={recording ? "Stop and send voice note" : "Record voice note"}
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
            recording
              ? "border-rose-500/50 bg-rose-500/20 text-rose-300"
              : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-purple-300 hover:border-purple-400"
          }`}
        >
          {recording ? `■ ${recordSeconds}s` : "🎤"}
        </button>
        <button
          type="submit"
          className="btn-aurora-primary rounded-xl px-5 py-2.5 text-xs font-bold transition hover:brightness-105"
        >
          Send
        </button>
      </form>
    </div>
  );
}
