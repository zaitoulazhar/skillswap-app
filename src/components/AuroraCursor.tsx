"use client";

import { useEffect, useRef, useState } from "react";

type CursorConfig = {
  enabled: boolean;
  sparks: boolean;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  glow: string;
  twinklePhase: number;
  isDot: boolean;
};

const CURSOR_KEY = "skillswap_cursor_v1";

const BRIGHT_COLORS = [
  { color: "rgba(196, 181, 253, 0.98)", glow: "rgba(139, 92, 246, 0.78)" }, // bright violet
  { color: "rgba(125, 211, 252, 0.98)", glow: "rgba(56, 189, 248, 0.75)" }, // bright sky-blue
  { color: "rgba(94, 234, 212, 0.96)", glow: "rgba(45, 212, 191, 0.70)" },  // bright teal
  { color: "rgba(244, 114, 182, 0.92)", glow: "rgba(192, 132, 252, 0.65)" }, // soft aurora pink-purple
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

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  innerRatio = 0.24
) {
  const inner = radius * innerRatio;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x, y, x + inner, y);
  ctx.quadraticCurveTo(x, y, x, y + radius);
  ctx.quadraticCurveTo(x, y, x - inner, y);
  ctx.quadraticCurveTo(x, y, x, y - radius);
  ctx.closePath();
}

export function AuroraCursor() {
  const [config, setConfig] = useState<CursorConfig>({ enabled: true, sparks: true });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const configRef = useRef<CursorConfig>({ enabled: true, sparks: true });

  useEffect(() => {
    configRef.current = config;
  }, [config]);

  useEffect(() => {
    const sync = () => {
      const next = readCursorConfig();
      configRef.current = next;
      setConfig(next);
    };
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

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = [];
    let lastX = -999;
    let lastY = -999;
    let lastSpawn = 0;
    let targetGlowX = -300;
    let targetGlowY = -300;
    let glowX = -300;
    let glowY = -300;

    const spawnParticles = (x: number, y: number, count: number) => {
      for (let i = 0; i < count; i += 1) {
        if (particles.length > 90) particles.shift();
        const palette = BRIGHT_COLORS[Math.floor(Math.random() * BRIGHT_COLORS.length)];
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.14 + Math.random() * 0.45;
        const isDot = Math.random() < 0.18;

        particles.push({
          x: x + (Math.random() - 0.5) * 32,
          y: y + (Math.random() - 0.5) * 32,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.22,
          size: isDot ? 2.2 + Math.random() * 1.6 : 7.5 + Math.random() * 8.5,
          life: 0,
          maxLife: 65 + Math.random() * 45,
          color: palette.color,
          glow: palette.glow,
          twinklePhase: Math.random() * Math.PI * 2,
          isDot,
        });
      }
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetGlowX = e.clientX;
      targetGlowY = e.clientY;

      if (!configRef.current.sparks) return;

      const now = performance.now();
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);

      if (dist > 8 && now - lastSpawn > 22) {
        lastX = e.clientX;
        lastY = e.clientY;
        lastSpawn = now;
        const count = dist > 30 ? 4 : 2;
        spawnParticles(e.clientX, e.clientY, count);
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });

    const render = (now: number) => {
      glowX += (targetGlowX - glowX) * 0.14;
      glowY += (targetGlowY - glowY) * 0.14;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${glowX - 180}px, ${glowY - 180}px, 0)`;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.life += 1;

        if (p.life >= p.maxLife) {
          particles.splice(i, 1);
          continue;
        }

        const progress = p.life / p.maxLife;
        const fadeIn = Math.min(progress / 0.16, 1);
        const fadeOut = Math.pow(1 - progress, 1.55);
        const twinkle = 0.85 + 0.15 * Math.sin(now * 0.006 + p.twinklePhase);
        const alpha = fadeIn * fadeOut * twinkle * 0.96;

        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;

        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.shadowColor = p.glow;
        ctx.shadowBlur = p.isDot ? 8 : 16;
        ctx.fillStyle = p.color;

        if (p.isDot) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const scale = 0.72 + 0.42 * Math.sin(progress * Math.PI);
          drawFourPointStar(ctx, p.x, p.y, p.size * scale, 0.24);
          ctx.fill();
        }

        ctx.restore();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handleMove);
    };
  }, [config.enabled]);

  if (!config.enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      <div
        ref={glowRef}
        className="h-[360px] w-[360px] rounded-full opacity-40 blur-3xl will-change-transform"
        style={{
          transform: "translate3d(-300px, -300px, 0)",
          background:
            "radial-gradient(circle, rgba(139,92,246,0.28) 0%, rgba(56,189,248,0.16) 45%, transparent 72%)",
        }}
      />
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />
    </div>
  );
}
