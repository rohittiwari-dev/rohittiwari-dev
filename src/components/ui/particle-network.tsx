"use client";

import {
  useDebouncedCallback,
  useThrottledCallback,
} from "@tanstack/react-pacer";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useRef, useState } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  colorIndex: number;
}

const COLORS = ["#22d3ee", "#e879f9", "#34d399"] as const;
const MAX_CONNECT_DIST = 140;
const MAX_CONNECT_DIST_SQ = MAX_CONNECT_DIST * MAX_CONNECT_DIST;
const MOUSE_RADIUS = 260;
const MOUSE_RADIUS_SQ = MOUSE_RADIUS * MOUSE_RADIUS;

function createGlowSprite(color: string): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = 28;
  sprite.height = 28;
  const sCtx = sprite.getContext("2d");
  if (!sCtx) return sprite;

  const grad = sCtx.createRadialGradient(14, 14, 1, 14, 14, 14);
  grad.addColorStop(0, color);
  grad.addColorStop(0.35, `${color}66`);
  grad.addColorStop(1, "transparent");
  sCtx.fillStyle = grad;
  sCtx.fillRect(0, 0, 28, 28);
  return sprite;
}

export function ParticleNetwork() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const [reducedMotion, setReducedMotion] = useState(false);

  const mouseRef = useRef({ x: -1000, y: -1000 });
  const particlesRef = useRef<Particle[]>([]);
  const spritesRef = useRef<HTMLCanvasElement[]>([]);
  const sizeRef = useRef({ width: 0, height: 0 });
  const rafRef = useRef<number>(0);

  const initCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    sizeRef.current = { width, height };
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (spritesRef.current.length === 0) {
      spritesRef.current = COLORS.map(createGlowSprite);
    }

    const targetCount = Math.floor((width * height) / 14000);
    const count = Math.min(Math.max(24, targetCount), 85);
    const next: Particle[] = [];

    for (let i = 0; i < count; i++) {
      next.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.4 + 0.6,
        colorIndex: i % COLORS.length,
      });
    }
    particlesRef.current = next;
  }, []);

  const handleResize = useDebouncedCallback(
    () => {
      initCanvas();
    },
    { wait: 180 },
  );

  const handleMouseMove = useThrottledCallback(
    (x: number, y: number) => {
      mouseRef.current.x = x;
      mouseRef.current.y = y;
    },
    { wait: 24, leading: true, trailing: true },
  );

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Reference theme lightly so theme switches keep canvas synchronized.
    void theme;
    let disposed = false;

    const drawFrame = () => {
      const { width, height } = sizeRef.current;
      const particles = particlesRef.current;
      const sprites = spritesRef.current;
      const mouse = mouseRef.current;

      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const sprite = sprites[p.colorIndex];
        if (sprite) {
          const drawSize = p.radius * 7;
          ctx.drawImage(
            sprite,
            p.x - drawSize * 0.5,
            p.y - drawSize * 0.5,
            drawSize,
            drawSize,
          );
        }

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < MAX_CONNECT_DIST_SQ) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / MAX_CONNECT_DIST) * 0.14;
            if (alpha > 0.015) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
              ctx.stroke();
            }
          }
        }

        const dxMouse = mouse.x - p.x;
        const dyMouse = mouse.y - p.y;
        const distMouseSq = dxMouse * dxMouse + dyMouse * dyMouse;

        if (distMouseSq < MOUSE_RADIUS_SQ) {
          const distMouse = Math.sqrt(distMouseSq);
          const alpha = (1 - distMouse / MOUSE_RADIUS) * 0.45;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`;
          ctx.stroke();

          if (distMouse < MOUSE_RADIUS * 0.75) {
            p.x += dxMouse * 0.025;
            p.y += dyMouse * 0.025;
          }
        }
      }
    };

    const tick = () => {
      if (disposed || document.hidden || reducedMotion) return;
      drawFrame();
      rafRef.current = requestAnimationFrame(tick);
    };

    initCanvas();
    drawFrame();
    if (!reducedMotion && !document.hidden) {
      rafRef.current = requestAnimationFrame(tick);
    }

    const onPointerMove = (e: PointerEvent) => {
      handleMouseMove(e.clientX, e.clientY);
    };

    const onMouseLeave = () => {
      mouseRef.current.x = -1000;
      mouseRef.current.y = -1000;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
      } else if (!reducedMotion && !disposed) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onResize = () => handleResize();

    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      cancelAnimationFrame(rafRef.current);
    };
  }, [theme, reducedMotion, initCanvas, handleMouseMove, handleResize]);

  return (
    <div className="fixed inset-0 z-0 bg-black pointer-events-none overflow-hidden">
      {/* Animated gradient background */}
      <div
        className="absolute top-1/2 left-1/2 -ml-[70vmax] -mt-[70vmax] h-[140vmax] w-[140vmax] z-0 opacity-25 will-change-transform"
        style={{
          background:
            "conic-gradient(from 0deg at 50% 50%, #172554 0deg, #4c1d95 90deg, #0f172a 180deg, #831843 270deg, #172554 360deg)",
          animation: reducedMotion ? "none" : "bg-spin 30s linear infinite",
        }}
      />
      {/* Subtle radial overlay to focus the center */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_rgba(0,0,0,0.8)_100%)] z-0" />

      <canvas
        ref={canvasRef}
        className="block w-full h-full opacity-80 z-10 relative"
      />
    </div>
  );
}
