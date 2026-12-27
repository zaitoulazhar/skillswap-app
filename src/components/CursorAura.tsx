"use client";

import { useEffect, useRef, useState } from "react";

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
};

function readCursorEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const direct = window.localStorage.getItem("skillswap_cursor_v1");
    if (direct === "false" || direct === "off" || direct === "0") return false;
    if (direct === "true" || direct === "on" || direct === "1") return true;

    const rawSettings = window.localStorage.getItem("skillswap_settings_v1");
    if (rawSettings) {
      const parsed = JSON.parse(rawSettings) as Record<string, unknown>;
      if (typeof parsed.cursorGlow === "boolean") return parsed.cursorGlow;
      if (typeof parsed.glitterCursor === "boolean") return parsed.glitterCursor;
      if (typeof parsed.cursorAura === "boolean") return parsed.cursorAura;
    }
  } catch {
    // Ignore storage read errors
  }
  return true;
}

export function CursorAura() {
  const [enabled, setEnabled] = useState(true);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const sync = () => setEnabled(readCursorEnabled());
    sync();

    window.addEventListener("storage", sync);
    window.addEventListener("skillswap:settings-updated", sync);
    window.addEventListener("skillswap:cursor-updated", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("skillswap:settings-updated", sync);
      window.removeEventListener("skillswap:cursor-updated", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reduced) return;

    const ring = ringRef.current;
    const canvas = canvasRef.current;
    if (!ring || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const target = { x: width * 0.5, y: height * 0.35 };
    const pos = { x: target.x, y: target.y };
    const sparks: Spark[] = [];
    let lastSpawn = 0;
    let rafId = 0;

    const colors = [
      "rgba(192, 132, 252, 0.95)",
      "rgba(168, 85, 247, 0.9)",
      "rgba(56, 189, 248, 0.9)",
      "rgba(245, 243, 255, 0.85)",
    ];

    const addSparks = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.35 + Math.random() * 1.5;
        const maxLife = 22 + Math.random() * 20;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          life: maxLife,
          maxLife,
          size: 1.2 + Math.random() * 2.1,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      if (sparks.length > 130) sparks.splice(0, sparks.length - 130);
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const now = performance.now();
      if (now - lastSpawn > 24) {
        addSparks(e.clientX, e.clientY, 2);
        lastSpawn = now;
      }
    };

    const onDown = (e: PointerEvent) => addSparks(e.clientX, e.clientY, 12);
    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("resize", onResize);

    const render = () => {
      pos.x += (target.x - pos.x) * 0.16;
      pos.y += (target.y - pos.y) * 0.16;
      ring.style.transform = `translate3d(${pos.x - 21}px, ${pos.y - 21}px, 0)`;

      ctx.clearRect(0, 0, width, height);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vx *= 0.96;
        s.vy = s.vy * 0.96 + 0.02;
        s.life -= 1;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        const alpha = s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.translate(s.x, s.y);
        ctx.rotate(Math.PI / 4);
        const r = s.size * (0.65 + alpha * 0.75);
        ctx.fillRect(-r, -r * 0.3, r * 2, r * 0.6);
        ctx.fillRect(-r * 0.3, -r, r * 0.6, r * 2);
        ctx.restore();
      }
      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("resize", onResize);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-[42px] w-[42px] rounded-full border border-purple-400/50 bg-gradient-to-br from-purple-500/15 to-sky-400/10 shadow-[0_0_28px_rgba(168,85,247,0.38)] backdrop-blur-[1px]"
      />
    </div>
  );
}
