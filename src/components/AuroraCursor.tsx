"use client";

import { useEffect, useState, type CSSProperties } from "react";

type CursorConfig = {
  enabled: boolean;
  sparks: boolean;
};

type Spark = {
  id: number;
  x: number;
  y: number;
  size: number;
  dx: number;
  color: string;
  glow: string;
};

const CURSOR_KEY = "skillswap_cursor_v1";

const STAR_PALETTE = [
  {
    color: "linear-gradient(135deg, #ffffff 0%, #38bdf8 55%, #6366f1 100%)",
    glow: "rgba(56, 189, 248, 0.95)",
  },
  {
    color: "linear-gradient(135deg, #ffffff 0%, #c084fc 55%, #7e22ce 100%)",
    glow: "rgba(192, 132, 252, 0.95)",
  },
  {
    color: "linear-gradient(135deg, #ffffff 0%, #34d399 55%, #0ea5e9 100%)",
    glow: "rgba(52, 211, 153, 0.92)",
  },
  {
    color: "linear-gradient(135deg, #ffffff 0%, #f472b6 55%, #a855f7 100%)",
    glow: "rgba(244, 114, 182, 0.92)",
  },
];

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
  const [pos, setPos] = useState({ x: -240, y: -240 });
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
      if (now - lastSparkAt < 22) return;
      lastSparkAt = now;

      const burstCount = Math.random() > 0.45 ? 2 : 1;
      const nextBatch: Spark[] = [];

      for (let i = 0; i < burstCount; i += 1) {
        const palette = STAR_PALETTE[(sparkId + i) % STAR_PALETTE.length];
        const id = ++sparkId;
        nextBatch.push({
          id,
          x: e.clientX + (Math.random() - 0.5) * 22,
          y: e.clientY + (Math.random() - 0.5) * 22,
          size: 8 + Math.random() * 9,
          dx: (Math.random() - 0.5) * 34,
          color: palette.color,
          glow: palette.glow,
        });
      }

      setSparks((prev) => [...prev.slice(-34), ...nextBatch]);

      const ids = nextBatch.map((s) => s.id);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((item) => !ids.includes(item.id)));
      }, 740);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [config.enabled, config.sparks]);

  if (!config.enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <div
        className="h-64 w-64 rounded-full opacity-40 blur-3xl transition-transform duration-75"
        style={{
          transform: `translate3d(${pos.x - 128}px, ${pos.y - 128}px, 0)`,
          background:
            "radial-gradient(circle, rgba(168,85,247,0.52) 0%, rgba(56,189,248,0.34) 45%, rgba(52,211,153,0.14) 65%, transparent 76%)",
        }}
      />

      {sparks.map((spark) => {
        const style = {
          left: spark.x,
          top: spark.y,
          "--size": `${spark.size}px`,
          "--dx": `${spark.dx}px`,
          "--spark-color": spark.color,
          "--spark-glow": spark.glow,
        } as CSSProperties;

        return <span key={spark.id} className="aurora-spark" style={style} />;
      })}
    </div>
  );
}
