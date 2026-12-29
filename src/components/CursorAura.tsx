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
  rotation: number;
  vRot: number;
  life: number;
  maxLife: number;
  color: string;
  glow: string;
  twinklePhase: number;
  isDot: boolean;
};

const CURSOR_KEY = "skillswap_cursor_v1";

const AURORA_PALETTE = [
  { color: "rgba(216, 180, 254, 0.98)", glow: "rgba(147, 51, 234, 0.85)" }, // luminous lavender
  { color: "rgba(125, 211, 252, 0.98)", glow: "rgba(14, 165, 233, 0.80)" }, // crisp sky
  { color: "rgba(94, 234, 212, 0.95)", glow: "rgba(20, 184, 166, 0.75)" },  // vibrant teal
  { color: "rgba(255, 255, 255, 0.95)", glow: "rgba(168, 85, 247, 0.75)" }, // starlight white-violet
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

function drawBalancedSparkle(
  ctx: CanvasRenderingContext2D,
  radius: number,
  innerRatio = 0.36
) {
  const inner = radius * innerRatio;
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.quadraticCurveTo(inner * 0.35, -inner * 0.35, radius, 0);
  ctx.quadraticCurveTo(inner * 0.35, inner * 0.35, 0, radius);
  ctx.quadraticCurveTo(-inner * 0.35, inner * 0.35, -radius, 0);
  ctx.quadraticCurveTo(-inner * 0.35, -inner * 0.35, 0, -radius);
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

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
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
        if (particles.length > 85) particles.shift();
        const palette = AURORA_PALETTE[Math.floor(Math.random() * AURORA_PALETTE.length)];
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.18 + Math.random() * 0.55;
        const isDot = Math.random() < 0.35;

        particles.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 26,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.25,
          size: isDot ? 1.8 + Math.random() * 1.8 : 6.5 + Math.random() * 7.5,
          rotation: (Math.random() - 0.5) * 0.4,
          vRot: (Math.random() - 0.5) * 0.015,
          life: 0,
          maxLife: 55 + Math.random() * 40,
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

      if (dist > 9 && now - lastSpawn > 24) {
        lastX = e.clientX;
        lastY = e.clientY;
        lastSpawn = now;
        const count = dist > 35 ? 3 : 2;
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
        const fadeIn = Math.min(progress / 0.15, 1);
        const fadeOut = Math.pow(1 - progress, 1.5);
        const twinkle = 0.8 + 0.2 * Math.sin(now * 0.008 + p.twinklePhase);
        const alpha = fadeIn * fadeOut * twinkle;

        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.vx *= 0.982;
        p.vy *= 0.982;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.shadowColor = p.glow;
        ctx.shadowBlur = p.isDot ? 8 : 14;
        ctx.fillStyle = p.color;

        if (p.isDot) {
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const scale = 0.75 + 0.35 * Math.sin(progress * Math.PI);
          const r = p.size * scale;
          drawBalancedSparkle(ctx, r, 0.38);
          ctx.fill();

          // Soft bright core so it doesn't look flat
          ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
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
            "radial-gradient(circle, rgba(139,92,246,0.26) 0%, rgba(56,189,248,0.15) 45%, transparent 72%)",
        }}
      />
      <canvas ref={canvasRef} className="fixed inset-0 h-full w-full" />
    </div>
  );
}
