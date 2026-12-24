"use client";

import { useEffect, useRef, useState } from "react";

type VoiceLangMode = "en-US" | "ur-PK" | "hi-IN";

type SpeechRecognitionAlternativeLike = {
  transcript: string;
};

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
};

type SpeechRecognitionErrorEventLike = {
  error: string;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

type VoiceMicButtonProps = {
  onText: (text: string) => void;
  defaultLang?: VoiceLangMode;
  disabled?: boolean;
};

export function VoiceMicButton({
  onText,
  defaultLang = "ur-PK",
  disabled = false,
}: VoiceMicButtonProps) {
  const [lang, setLang] = useState<VoiceLangMode>(defaultLang);
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  const getSpeechConstructor = (): SpeechRecognitionConstructor | null => {
    if (typeof window === "undefined") return null;
    const w = window as unknown as {
      SpeechRecognition?: SpeechRecognitionConstructor;
      webkitSpeechRecognition?: SpeechRecognitionConstructor;
    };
    return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
  };

  useEffect(() => {
    setSupported(Boolean(getSpeechConstructor()));
    return () => {
      recRef.current?.abort();
    };
  }, []);

  const cycleLang = () => {
    setLang((prev) =>
      prev === "ur-PK" ? "en-US" : prev === "en-US" ? "hi-IN" : "ur-PK"
    );
  };

  const toggleMic = () => {
    if (disabled) return;
    setErrorMsg(null);

    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }

    const SpeechRec = getSpeechConstructor();
    if (!SpeechRec) {
      setSupported(false);
      setErrorMsg("Is browser mein voice input support nahi hai.");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = lang;
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;

    rec.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal && res[0]?.transcript) {
          transcript += ` ${res[0].transcript}`;
        }
      }
      const clean = transcript.replace(/\s+/g, " ").trim();
      if (clean) {
        onText(clean);
      }
    };

    rec.onerror = (event) => {
      setListening(false);
      if (event.error === "not-allowed") {
        setErrorMsg("Microphone ki permission allow karo.");
      } else if (event.error === "no-speech") {
        setErrorMsg("Aawaz nahi aayi. Dobara try karo.");
      } else {
        setErrorMsg(`Voice error: ${event.error}`);
      }
    };

    rec.onend = () => {
      setListening(false);
    };

    recRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      setErrorMsg("Microphone start nahi ho saka.");
    }
  };

  if (!supported) {
    return null;
  }

  const langLabel = lang === "en-US" ? "EN" : lang === "hi-IN" ? "HI" : "UR";

  return (
    <div className="relative flex items-center gap-1">
      <button
        type="button"
        onClick={cycleLang}
        disabled={listening || disabled}
        title="Voice language badlo (UR / EN / HI)"
        className="h-10 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2 text-xs font-semibold text-[var(--text-muted)] transition hover:border-[var(--accent)] hover:text-[var(--text-main)] disabled:opacity-50"
      >
        {langLabel}
      </button>

      <button
        type="button"
        onClick={toggleMic}
        disabled={disabled}
        title={listening ? "Sun raha hai... rokne ke liye click karo" : "Voice message"}
        aria-label="Voice message"
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition ${
          listening
            ? "animate-pulse border-[var(--accent)] bg-[var(--accent)] text-white"
            : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--text-main)]"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current">
          <path d="M12 14a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z" />
        </svg>
      </button>

      {errorMsg && (
        <span className="absolute -top-7 right-0 whitespace-nowrap rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2 py-0.5 text-[11px] text-[var(--accent)]">
          {errorMsg}
        </span>
      )}
    </div>
  );
}
