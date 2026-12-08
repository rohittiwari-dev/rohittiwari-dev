"use client";

import { useThrottledCallback } from "@tanstack/react-pacer";
import { useCallback, useEffect, useRef } from "react";

/**
 * Thin gradient progress bar pinned to the top of the viewport that tracks
 * scroll position 1:1 on the GPU without spring lag.
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);

  const syncProgress = useCallback(() => {
    rafRef.current = 0;
    const bar = barRef.current;
    if (!bar) return;

    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const ratio =
      maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;

    bar.style.transform = `scale3d(${ratio}, 1, 1)`;
  }, []);

  const scheduleSync = useCallback(() => {
    if (!rafRef.current) {
      rafRef.current = requestAnimationFrame(syncProgress);
    }
  }, [syncProgress]);

  const throttledHeightSync = useThrottledCallback(scheduleSync, {
    wait: 80,
    leading: true,
    trailing: true,
  });

  useEffect(() => {
    scheduleSync();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", throttledHeightSync, { passive: true });

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && document.documentElement) {
      resizeObserver = new ResizeObserver(() => {
        throttledHeightSync();
      });
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", throttledHeightSync);
      resizeObserver?.disconnect();
    };
  }, [scheduleSync, throttledHeightSync]);

  return (
    <div
      ref={barRef}
      aria-hidden
      style={{
        transform: "scale3d(0, 1, 1)",
        contain: "layout paint style",
      }}
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-gradient-to-r from-cyan-400 via-fuchsia-400 to-emerald-400 will-change-transform"
    />
  );
}
