"use client";

import { useThrottledCallback } from "@tanstack/react-pacer";
import { useEffect, useRef, useState } from "react";

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], input, textarea, select, [data-cursor="pointer"]';

export default function PremiumCursor() {
  const [enabled, setEnabled] = useState(false);

  const dotWrapRef = useRef<HTMLDivElement>(null);
  const dotInnerRef = useRef<HTMLSpanElement>(null);
  const ringWrapRef = useRef<HTMLDivElement>(null);
  const ringInnerRef = useRef<HTMLSpanElement>(null);

  const targetRef = useRef({ x: -100, y: -100 });
  const ringPosRef = useRef({ x: -100, y: -100 });
  const hoveredRef = useRef(false);
  const visibleRef = useRef(false);
  const rafRef = useRef<number>(0);

  const checkInteractiveTarget = useThrottledCallback(
    (target: EventTarget | null) => {
      const el = target instanceof Element ? target : null;
      const nextHovered = Boolean(el?.closest(INTERACTIVE_SELECTOR));
      if (nextHovered !== hoveredRef.current) {
        hoveredRef.current = nextHovered;
        const val = nextHovered ? "true" : "false";
        if (ringInnerRef.current) ringInnerRef.current.dataset.hover = val;
        if (dotInnerRef.current) dotInnerRef.current.dataset.hover = val;
      }
    },
    { wait: 32, leading: true, trailing: true },
  );

  useEffect(() => {
    const touch =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (touch || reducedMotion) {
      setEnabled(false);
      return;
    }

    setEnabled(true);
    document.body.classList.add("custom-cursor-active");

    let disposed = false;

    const tickRing = () => {
      if (disposed) return;
      const ringWrap = ringWrapRef.current;
      if (!ringWrap) {
        rafRef.current = 0;
        return;
      }

      const tx = targetRef.current.x;
      const ty = targetRef.current.y;
      const rx = ringPosRef.current.x;
      const ry = ringPosRef.current.y;

      const dx = tx - rx;
      const dy = ty - ry;

      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) {
        ringPosRef.current.x = tx;
        ringPosRef.current.y = ty;
        ringWrap.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
        rafRef.current = 0;
        return;
      }

      const nx = rx + dx * 0.36;
      const ny = ry + dy * 0.36;
      ringPosRef.current.x = nx;
      ringPosRef.current.y = ny;
      ringWrap.style.transform = `translate3d(${nx}px, ${ny}px, 0)`;
      rafRef.current = requestAnimationFrame(tickRing);
    };

    const setVisibility = (visible: boolean) => {
      if (visibleRef.current === visible) return;
      visibleRef.current = visible;
      const opacity = visible ? "1" : "0";
      if (dotWrapRef.current) dotWrapRef.current.style.opacity = opacity;
      if (ringWrapRef.current) ringWrapRef.current.style.opacity = opacity;
    };

    const onPointerMove = (e: PointerEvent) => {
      const x = e.clientX;
      const y = e.clientY;

      if (!visibleRef.current) {
        ringPosRef.current.x = x;
        ringPosRef.current.y = y;
        setVisibility(true);
      }

      targetRef.current.x = x;
      targetRef.current.y = y;

      // Update precision dot immediately with zero transition delay
      if (dotWrapRef.current) {
        dotWrapRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }

      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(tickRing);
      }

      checkInteractiveTarget(e.target);
    };

    const onPointerLeave = () => {
      setVisibility(false);
      if (hoveredRef.current) {
        hoveredRef.current = false;
        if (ringInnerRef.current) ringInnerRef.current.dataset.hover = "false";
        if (dotInnerRef.current) dotInnerRef.current.dataset.hover = "false";
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      document.body.classList.remove("custom-cursor-active");
    };
  }, [checkInteractiveTarget]);

  if (!enabled) return null;

  return (
    <>
      {/* Outer Ring Wrapper (instant translate3d positioning, no CSS transition on position) */}
      <div
        ref={ringWrapRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[9999] opacity-0 will-change-transform"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <span
          ref={ringInnerRef}
          data-hover="false"
          className="block size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/50 transition-[transform,border-color,background-color] duration-150 ease-out data-[hover=true]:scale-150 data-[hover=true]:border-cyan-300/80 data-[hover=true]:bg-cyan-400/10"
        />
      </div>

      {/* Inner Precision Dot (zero lag, locked to pointer, stays visible on hover) */}
      <div
        ref={dotWrapRef}
        aria-hidden
        className="pointer-events-none fixed top-0 left-0 z-[10000] opacity-0 will-change-transform"
        style={{ transform: "translate3d(-100px, -100px, 0)" }}
      >
        <span
          ref={dotInnerRef}
          data-hover="false"
          className="block size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-400 transition-[transform,background-color] duration-100 ease-out data-[hover=true]:scale-75 data-[hover=true]:bg-cyan-300"
        />
      </div>
    </>
  );
}
