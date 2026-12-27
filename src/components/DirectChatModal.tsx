"use client";

import { useEffect, useRef, useState } from "react";
import { VoiceMessageBubble } from "./VoiceMessageBubble";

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
  edited?: boolean;
  audioUrl?: string;
  durationSec?: number;
  transcript?: string;
};

const STORAGE_PREFIX = "skillswap_dm_v1_";
const SETTINGS_KEY = "skillswap_settings_v1";

function formatNow() {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function buildAutoTranscript(text: string, isVoice: boolean): string {
  if (!isVoice) return text;
  const hasUrdu = /[\u0600-\u06FF]/.test(text);
  if (hasUrdu) {
    return `Auto-Transcript (UR/EN): ${text}`;
  }
  return `Auto-Transcript: ${text}`;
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
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [showScrollDown, setShowScrollDown] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [autoTranslateVoice, setAutoTranslateVoice] = useState(true);

  const listRef = useRef<HTMLDivElement | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<number | null>(null);
  const recordSecondsRef = useRef(0);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { autoTranslateVoice?: boolean };
        if (typeof parsed.autoTranslateVoice === "boolean") {
          setAutoTranslateVoice(parsed.autoTranslateVoice);
        }
      }
    } catch {
      // Ignore settings read errors
    }

    const syncSettings = () => {
      try {
        const raw = window.localStorage.getItem(SETTINGS_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as { autoTranslateVoice?: boolean };
        if (typeof parsed.autoTranslateVoice === "boolean") {
          setAutoTranslateVoice(parsed.autoTranslateVoice);
        }
      } catch {
        // Ignore
      }
    };

    window.addEventListener("skillswap:settings-updated", syncSettings);
    return () => {
      window.removeEventListener("skillswap:settings-updated", syncSettings);
    };
  }, []);

  useEffect(() => {
    if (!peer) return;

    setMenuOpenId(null);
    setEditingId(null);
    setEditDraft("");
    setRecording(false);
    setRecordSeconds(0);
    recordSecondsRef.current = 0;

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
    if (!peer) return;
    try {
      window.localStorage.setItem(
        `${STORAGE_PREFIX}${peer.id}`,
        JSON.stringify(messages)
      );
    } catch {
      // Ignore storage write errors
    }
  }, [messages, peer]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) window.clearInterval(recordTimerRef.current);
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
    };
  }, []);

  if (!peer) return null;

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
    requestAnimationFrame(() => scrollToBottom("smooth"));
  };

  const appendVoiceMessage = (audioUrl?: string, durationSec = 4) => {
    const spoken =
      draft.trim() || "Voice note sent for skill swap discussion.";
    const newMsg: ChatMessage = {
      id: `${Date.now()}`,
      sender: "me",
      text: spoken,
      time: formatNow(),
      audioUrl,
      durationSec,
      transcript: autoTranslateVoice
        ? buildAutoTranscript(spoken, true)
        : undefined,
    };

    setMessages((prev) => [...prev, newMsg]);
    setDraft("");
    requestAnimationFrame(() => scrollToBottom("smooth"));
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

  const handleClearChat = () => {
    setMessages([]);
    setMenuOpenId(null);
    setEditingId(null);
    try {
      window.localStorage.removeItem(`${STORAGE_PREFIX}${peer.id}`);
    } catch {
      // Ignore storage errors
    }
  };

  const startEdit = (msg: ChatMessage) => {
    setEditingId(msg.id);
    setEditDraft(msg.text);
    setMenuOpenId(null);
  };

  const saveEdit = (id: string) => {
    const clean = editDraft.trim();
    if (!clean) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              text: clean,
              edited: true,
              transcript:
                m.audioUrl || m.durationSec
                  ? autoTranslateVoice
                    ? buildAutoTranscript(clean, true)
                    : m.transcript
                  : m.transcript,
            }
          : m
      )
    );
    setEditingId(null);
    setEditDraft("");
  };

  const deleteMessage = (id: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    setMenuOpenId(null);
    if (editingId === id) {
      setEditingId(null);
      setEditDraft("");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs">
      <button
        type="button"
        aria-label="Close direct chat"
        className="flex-1 cursor-default"
        onClick={onClose}
      />

      <div className="relative flex h-dvh w-full max-w-md flex-col border-l border-[var(--border-strong)] bg-[var(--bg-sidebar)] shadow-2xl">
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

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleClearChat}
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500/20"
            >
              Clear Chat
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/70 px-5 py-2.5 text-[11px] text-[var(--text-muted)]">
          <span className="font-semibold text-emerald-400">Offers:</span>{" "}
          {peer.offers} <span className="mx-1.5 text-white/25">⇄</span>{" "}
          <span className="font-semibold text-[#a78bfa]">Wants:</span>{" "}
          {peer.wants}
        </div>

        <div
          ref={listRef}
          onScroll={handleScroll}
          className="relative flex-1 space-y-3 overflow-y-auto px-5 py-4"
        >
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-xs text-[var(--text-muted)]">
              Chat clear hai. Naya message ya voice note bhej kar swap shuru karo.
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
                  <div className="relative flex max-w-[88%] items-start gap-1.5">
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
                      <div className="w-64 space-y-2 rounded-2xl border border-[#7c5cff]/50 bg-[var(--bg-card)] p-3">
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
                          className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1.5 text-xs text-[var(--text-main)] focus:border-[#7c5cff] focus:outline-none"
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
                            className="rounded-lg bg-[#7c5cff] px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`min-w-52 rounded-2xl px-4 py-2.5 text-xs leading-relaxed sm:text-sm ${
                          isMe
                            ? "bg-gradient-to-r from-[#7c5cff] to-[#6344f5] text-white shadow-[0_8px_20px_-8px_rgba(124,92,255,0.75)]"
                            : "border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-main)]"
                        }`}
                      >
                        {isVoice ? (
                          <VoiceMessageBubble
                            audioUrl={m.audioUrl}
                            durationSec={m.durationSec ?? 4}
                            transcript={
                              autoTranslateVoice
                                ? m.transcript ?? buildAutoTranscript(m.text, true)
                                : undefined
                            }
                            isMe={isMe}
                          />
                        ) : (
                          m.text
                        )}
                      </div>
                    )}
                  </div>

                  <span className="mt-1 px-1 text-[10px] text-[var(--text-muted)]">
                    {isMe ? "You" : peer.name.split(" ")[0]} • {m.time}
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
            className="absolute bottom-20 right-5 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#7c5cff]/50 bg-[var(--bg-card)] text-sm font-bold text-[#c4b5fd] shadow-lg transition hover:bg-[#7c5cff] hover:text-white"
          >
            ↓
          </button>
        )}

        <form
          onSubmit={sendMessage}
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5"
        >
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={
                recording
                  ? `Recording... ${recordSeconds}s (tap mic to send)`
                  : `Message ${peer.name.split(" ")[0]} privately...`
              }
              className="flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] focus:border-[#7c5cff] focus:outline-none"
            />
            <button
              type="button"
              onClick={toggleRecording}
              aria-label={recording ? "Stop and send voice note" : "Record voice note"}
              className={`rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                recording
                  ? "border-rose-500/50 bg-rose-500/20 text-rose-200"
                  : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[#c4b5fd] hover:border-[#7c5cff]"
              }`}
            >
              {recording ? `■ ${recordSeconds}s` : "🎤"}
            </button>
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
