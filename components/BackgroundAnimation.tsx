"use client";

import { useEffect, useRef } from "react";

const ACCENT = "217, 78, 30";
const MUTED = "220, 220, 220";
const LINK_DISTANCE = 140;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  accent: boolean;
}

/** Pre-renders one soft dot so each frame draws an image instead of building gradients. */
function makeSprite(
  rgb: string,
  alpha: number,
  size: number,
  dpr: number,
): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  const px = Math.ceil(size * 2 * dpr);
  sprite.width = px;
  sprite.height = px;
  const ctx = sprite.getContext("2d");
  if (ctx) {
    const c = px / 2;
    const gradient = ctx.createRadialGradient(c, c, 0, c, c, c);
    gradient.addColorStop(0, `rgba(${rgb}, ${alpha})`);
    gradient.addColorStop(0.35, `rgba(${rgb}, ${alpha * 0.5})`);
    gradient.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, px, px);
  }
  return sprite;
}

/**
 * Ambient network of points behind the page. Calm by design: slow drift, faint links.
 * Pauses when the tab is hidden, draws one still frame under reduced motion, and scales
 * for high-density screens.
 */
export function BackgroundAnimation() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let frame = 0;
    let last = 0;
    let running = false;

    const accentSprite = makeSprite(ACCENT, 0.5, 6, dpr);
    const mutedSprite = makeSprite(MUTED, 0.3, 6, dpr);

    const seed = () => {
      const density = coarse ? 40000 : 24000;
      const count = Math.min(
        coarse ? 24 : 48,
        Math.floor((width * height) / density),
      );
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        r: Math.random() * 2 + 2.5,
        accent: Math.random() > 0.6,
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) seed();
      draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const maxSq = LINK_DISTANCE * LINK_DISTANCE;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const sq = dx * dx + dy * dy;
          if (sq > maxSq) continue;
          const alpha = (1 - Math.sqrt(sq) / LINK_DISTANCE) * 0.22;
          ctx.strokeStyle = `rgba(${a.accent || b.accent ? ACCENT : MUTED}, ${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
      for (const p of particles) {
        const size = p.r * 2;
        ctx.drawImage(
          p.accent ? accentSprite : mutedSprite,
          p.x - p.r,
          p.y - p.r,
          size,
          size,
        );
      }
    };

    const step = (time: number) => {
      const dt = Math.min(48, time - (last || time)) / 16;
      last = time;
      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    const start = () => {
      if (running || motion.matches || document.hidden) return;
      running = true;
      last = 0;
      frame = requestAnimationFrame(step);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(frame);
    };
    const sync = () => {
      if (motion.matches || document.hidden) {
        stop();
        draw();
      } else {
        start();
      }
    };

    resize();
    sync();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      stop();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
