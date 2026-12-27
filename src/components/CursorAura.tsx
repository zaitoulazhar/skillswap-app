"use client";

import { useEffect, useRef } from "react";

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

export function CursorAura() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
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
      "rgba(250, 250, 250, 0.95)",
      "rgba(212, 212, 216, 0.9)",
      "rgba(161, 161, 170, 0.85)",
      "rgba(16, 185, 129, 0.75)",
    ];

    const addSparks = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.35 + Math.random() * 1.6;
        const maxLife = 20 + Math.random() * 22;
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.3,
          life: maxLife,
          maxLife,
          size: 1 + Math.random() * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
        });
      }
      if (sparks.length > 120) {
        sparks.splice(0, sparks.length - 120);
      }
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      const now = performance.now();
      if (now - lastSpawn > 26) {
        addSparks(e.clientX, e.clientY, 2);
        lastSpawn = now;
      }
    };

    const onDown = (e: PointerEvent) => {
      addSparks(e.clientX, e.clientY, 10);
    };

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("resize", onResize);

    const render = () => {
      pos.x += (target.x - pos.x) * 0.15;
      pos.y += (target.y - pos.y) * 0.15;
      ring.style.transform = `translate3d(${pos.x - 20}px, ${pos.y - 20}px, 0)`;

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
        const r = s.size * (0.65 + alpha * 0.7);
        ctx.fillRect(-r, -r * 0.32, r * 2, r * 0.64);
        ctx.fillRect(-r * 0.32, -r, r * 0.64, r * 2);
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
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-10 w-10 rounded-full border border-zinc-200/35 bg-white/[0.04] shadow-[0_0_24px_rgba(244,244,245,0.14)] backdrop-blur-[1px]"
      />
    </div>
  );
}
