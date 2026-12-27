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
  hue: number;
};

const SETTINGS_KEY = "skillswap_settings_v1";

function readCursorAuraEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as { cursorAura?: boolean };
    return typeof parsed.cursorAura === "boolean" ? parsed.cursorAura : true;
  } catch {
    return true;
  }
}

export function CursorAura() {
  const [enabled, setEnabled] = useState<boolean>(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const syncSetting = () => setEnabled(readCursorAuraEnabled());
    syncSetting();
    window.addEventListener("storage", syncSetting);
    window.addEventListener("skillswap:settings-updated", syncSetting);
    return () => {
      window.removeEventListener("storage", syncSetting);
      window.removeEventListener("skillswap:settings-updated", syncSetting);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const canvas = canvasRef.current;
    const glow = glowRef.current;
    if (!canvas || !glow) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    let targetX = width / 2;
    let targetY = height / 2;
    let currentX = targetX;
    let currentY = targetY;
    let lastX = targetX;
    let lastY = targetY;
    let energy = 0.45;
    let rafId = 0;

    const sparks: Spark[] = [];
    const hues = [258, 198, 160];

    const spawnSparks = (x: number, y: number, speed: number) => {
      const count = Math.min(8, Math.max(2, Math.floor(speed / 10)));
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const velocity = 0.5 + Math.random() * 2;
        sparks.push({
          x: x + (Math.random() - 0.5) * 32,
          y: y + (Math.random() - 0.5) * 32,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - 0.4,
          life: 0,
          maxLife: 30 + Math.random() * 26,
          size: 1.6 + Math.random() * 2.6,
          hue: hues[Math.floor(Math.random() * hues.length)],
        });
      }
      if (sparks.length > 160) sparks.splice(0, sparks.length - 160);
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handlePointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const speed = Math.hypot(targetX - lastX, targetY - lastY);
      lastX = targetX;
      lastY = targetY;
      energy = Math.min(1, energy + speed / 140);
      spawnSparks(targetX, targetY, speed);
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    const render = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      energy = Math.max(0.28, energy * 0.97);

      const radius = 210 + energy * 170;
      const alpha = 0.24 + energy * 0.28;

      glow.style.transform = `translate3d(${currentX - radius}px, ${currentY - radius}px, 0)`;
      glow.style.width = `${radius * 2}px`;
      glow.style.height = `${radius * 2}px`;
      glow.style.background = `radial-gradient(circle, rgba(124, 92, 255, ${alpha}) 0%, rgba(56, 189, 248, ${
        alpha * 0.65
      }) 40%, rgba(16, 185, 129, ${alpha * 0.25}) 62%, transparent 76%)`;

      ctx.clearRect(0, 0, width, height);

      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;

        if (s.life >= s.maxLife) {
          sparks.splice(i, 1);
          continue;
        }

        const t = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = t * 0.95;
        ctx.fillStyle = `hsla(${s.hue}, 98%, 76%, 1)`;
        ctx.shadowColor = `hsla(${s.hue}, 98%, 70%, 1)`;
        ctx.shadowBlur = 12;

        ctx.beginPath();
        ctx.moveTo(s.x, s.y - s.size * 1.9);
        ctx.lineTo(s.x + s.size * 0.55, s.y - s.size * 0.55);
        ctx.lineTo(s.x + s.size * 1.9, s.y);
        ctx.lineTo(s.x + s.size * 0.55, s.y + s.size * 0.55);
        ctx.lineTo(s.x, s.y + s.size * 1.9);
        ctx.lineTo(s.x - s.size * 0.55, s.y + s.size * 0.55);
        ctx.lineTo(s.x - s.size * 1.9, s.y);
        ctx.lineTo(s.x - s.size * 0.55, s.y - s.size * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden mix-blend-screen">
      <div
        ref={glowRef}
        className="absolute left-0 top-0 rounded-full blur-2xl will-change-transform"
      />
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
