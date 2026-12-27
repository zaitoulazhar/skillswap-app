"use client";

import { useEffect, useState } from "react";

type CursorConfig = {
  enabled: boolean;
  sparks: boolean;
};

type Spark = {
  id: number;
  x: number;
  y: number;
};

const CURSOR_KEY = "skillswap_cursor_v1";

function readCursorConfig(): CursorConfig {
  try {
    const raw = window.localStorage.getItem(CURSOR_KEY);
    if (!raw) return { enabled: true, sparks: true };
    const parsed = JSON.parse(raw) as Partial<CursorConfig>;
    return {
      enabled: parsed.enabled ?? true,
      sparks: parsed.sparks ?? true,
    };
  } catch {
    return { enabled: true, sparks: true };
  }
}

export function AuroraCursor() {
  const [config, setConfig] = useState<CursorConfig>({ enabled: true, sparks: true });
  const [pos, setPos] = useState({ x: -200, y: -200 });
  const [sparks, setSparks] = useState<Spark[]>([]);

  useEffect(() => {
    const sync = () => setConfig(readCursorConfig());
    sync();
    window.addEventListener("skillswap:cursor-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("skillswap:cursor-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    if (!config.enabled) return;

    let sparkId = 0;
    let lastSparkAt = 0;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      setPos({ x: e.clientX, y: e.clientY });

      if (!config.sparks) return;
      const now = performance.now();
      if (now - lastSparkAt < 45) return;
      lastSparkAt = now;

      const id = ++sparkId;
      setSparks((prev) => [...prev.slice(-14), { id, x: e.clientX, y: e.clientY }]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((item) => item.id !== id));
      }, 520);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [config.enabled, config.sparks]);

  if (!config.enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <div
        className="h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl transition-transform duration-75"
        style={{
          transform: `translate3d(${pos.x - 112}px, ${pos.y - 112}px, 0)`,
          background:
            "radial-gradient(circle, rgba(168,85,247,0.55) 0%, rgba(56,189,248,0.32) 48%, transparent 72%)",
        }}
      />

      {sparks.map((spark) => (
        <span
          key={spark.id}
          className="aurora-spark fixed h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-300 shadow-[0_0_10px_rgba(168,85,247,0.95)]"
          style={{ left: spark.x, top: spark.y }}
        />
      ))}
    </div>
  );
}
