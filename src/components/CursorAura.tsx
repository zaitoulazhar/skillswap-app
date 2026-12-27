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
      "rgba(255, 255, 255, 0.96)",
      "rgba(228, 228, 231, 0.9)",
      "rgba(161, 161, 170, 0.85)",
      "rgba(52, 211, 153, 0.72)",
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
          size: 1.1 + Math.random() * 2.1,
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
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40">
      <canvas ref={canvasRef} className="h-full w-full" />
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-[42px] w-[42px] rounded-full border border-white/35 bg-white/[0.04] shadow-[0_0_28px_rgba(255,255,255,0.16)] backdrop-blur-[1px]"
      />
    </div>
  );
}
