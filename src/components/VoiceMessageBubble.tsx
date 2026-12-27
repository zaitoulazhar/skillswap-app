"use client";

import { useEffect, useRef, useState } from "react";

const BARS = [
  28, 52, 76, 40, 88, 64, 34, 92, 58, 72, 46, 84, 38, 68, 95, 50, 78, 42, 62, 32,
];

export function VoiceMessageBubble({
  audioUrl,
  durationSec,
  transcript,
  isMe,
}: {
  audioUrl?: string;
  durationSec: number;
  transcript?: string;
  isMe: boolean;
}) {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      audioRef.current?.pause();
    };
  }, []);

  const togglePlay = () => {
    if (audioUrl) {
      if (!audioRef.current) {
        audioRef.current = new Audio(audioUrl);
        audioRef.current.onended = () => {
          setPlaying(false);
          setProgress(0);
        };
        audioRef.current.ontimeupdate = () => {
          const el = audioRef.current;
          if (!el || !el.duration) return;
          setProgress(el.currentTime / el.duration);
        };
      }

      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play().catch(() => {});
        setPlaying(true);
      }
      return;
    }

    if (playing) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setPlaying(false);
      return;
    }

    setPlaying(true);
    const totalMs = Math.max(durationSec, 3) * 1000;
    const start = Date.now();
    timerRef.current = window.setInterval(() => {
      const ratio = Math.min(1, (Date.now() - start) / totalMs);
      setProgress(ratio);
      if (ratio >= 1) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setPlaying(false);
        setProgress(0);
      }
    }, 80);
  };

  const handleCopy = async () => {
    if (!transcript) return;
    try {
      await navigator.clipboard?.writeText(transcript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Ignore clipboard errors
    }
  };

  const mins = Math.floor(durationSec / 60);
  const secs = String(Math.floor(durationSec % 60)).padStart(2, "0");

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={playing ? "Pause voice message" : "Play voice message"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
            isMe
              ? "bg-white/20 text-white hover:bg-white/30"
              : "bg-[#7c5cff]/25 text-[#c4b5fd] hover:bg-[#7c5cff]/40"
          }`}
        >
          {playing ? "❚❚" : "▶"}
        </button>

        <div className="flex h-7 flex-1 items-center gap-[3px]">
          {BARS.map((height, idx) => {
            const active = idx / BARS.length <= progress;
            return (
              <span
                key={idx}
                style={{ height: `${height}%` }}
                className={`w-1 rounded-full transition-colors ${
                  active
                    ? isMe
                      ? "bg-white"
                      : "bg-emerald-400"
                    : isMe
                      ? "bg-white/35"
                      : "bg-white/20"
                }`}
              />
            );
          })}
        </div>

        <span className="shrink-0 text-[11px] font-medium opacity-85">
          {mins}:{secs}
        </span>
      </div>

      {transcript && (
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setShowTranslation((prev) => !prev)}
            className={`rounded-md px-2.5 py-1 text-[10px] font-semibold transition ${
              isMe
                ? "bg-white/15 text-white hover:bg-white/25"
                : "border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[#c4b5fd] hover:border-[#7c5cff]"
            }`}
          >
            {showTranslation ? "Hide Translation" : "See Translation"}
          </button>

          {showTranslation && (
            <button
              type="button"
              onClick={handleCopy}
              className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${
                isMe
                  ? "bg-white/15 text-white hover:bg-white/25"
                  : "border border-[var(--border-subtle)] bg-[var(--bg-main)] text-emerald-300 hover:border-emerald-400"
              }`}
            >
              {copied ? "Copied" : "Copy"}
            </button>
          )}
        </div>
      )}

      {transcript && showTranslation && (
        <p
          className={`border-t pt-1.5 text-[11px] leading-snug ${
            isMe
              ? "border-white/20 text-white/90"
              : "border-[var(--border-subtle)] text-[var(--text-muted)]"
          }`}
        >
          {transcript}
        </p>
      )}
    </div>
  );
}
