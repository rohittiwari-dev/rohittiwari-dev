"use client";

import { Debouncer, Throttler } from "@tanstack/react-pacer";
import { memo, useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

type PointerPoint = { x: number; y: number } | null;
type PointerSubscriber = (point: PointerPoint) => void;

const subscribers = new Set<PointerSubscriber>();
let lastKnownPoint: PointerPoint = null;
let listenersAttached = false;
let isScrolling = false;

const sharedPointerNotifier = new Throttler(
  (point: PointerPoint) => {
    if (isScrolling) return;
    for (const notify of subscribers) {
      notify(point);
    }
  },
  { wait: 32, leading: true, trailing: true },
);

const scrollSettleDebouncer = new Debouncer(
  () => {
    isScrolling = false;
    if (lastKnownPoint) {
      sharedPointerNotifier.maybeExecute(lastKnownPoint);
    }
  },
  { wait: 120 },
);

function onDocumentPointerMove(e: PointerEvent) {
  lastKnownPoint = { x: e.clientX, y: e.clientY };
  sharedPointerNotifier.maybeExecute(lastKnownPoint);
}

function onWindowScroll() {
  isScrolling = true;
  scrollSettleDebouncer.maybeExecute();
}

function attachSharedListeners() {
  if (listenersAttached || typeof window === "undefined") return;
  listenersAttached = true;
  window.addEventListener("scroll", onWindowScroll, { passive: true });
  document.body.addEventListener("pointermove", onDocumentPointerMove, {
    passive: true,
  });
}

function detachSharedListeners() {
  if (!listenersAttached || typeof window === "undefined") return;
  listenersAttached = false;
  sharedPointerNotifier.cancel();
  scrollSettleDebouncer.cancel();
  window.removeEventListener("scroll", onWindowScroll);
  document.body.removeEventListener("pointermove", onDocumentPointerMove);
}

function subscribePointer(fn: PointerSubscriber) {
  subscribers.add(fn);
  if (subscribers.size === 1) {
    attachSharedListeners();
  }
  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0) {
      detachSharedListeners();
    }
  };
}

interface GlowingEffectProps {
  blur?: number;
  inactiveZone?: number;
  proximity?: number;
  spread?: number;
  variant?: "default" | "white";
  glow?: boolean;
  className?: string;
  disabled?: boolean;
  borderWidth?: number;
}

const GlowingEffect = memo(
  ({
    blur = 0,
    inactiveZone = 0.7,
    proximity = 0,
    spread = 20,
    variant = "default",
    glow = false,
    className,
    borderWidth = 1,
    disabled = true,
  }: GlowingEffectProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const isVisibleRef = useRef(true);
    const lastActiveRef = useRef(false);

    const handleMove = useCallback(
      (point: PointerPoint) => {
        const element = containerRef.current;
        if (!element || !isVisibleRef.current || !point) return;

        const { left, top, width, height } = element.getBoundingClientRect();
        const mouseX = point.x;
        const mouseY = point.y;

        const isWithinProximity =
          mouseX > left - proximity &&
          mouseX < left + width + proximity &&
          mouseY > top - proximity &&
          mouseY < top + height + proximity;

        if (!isWithinProximity) {
          if (lastActiveRef.current) {
            lastActiveRef.current = false;
            element.style.setProperty("--active", "0");
          }
          return;
        }

        const centerX = left + width * 0.5;
        const centerY = top + height * 0.5;
        const distanceFromCenter = Math.hypot(
          mouseX - centerX,
          mouseY - centerY,
        );
        const inactiveRadius = 0.5 * Math.min(width, height) * inactiveZone;

        if (distanceFromCenter < inactiveRadius) {
          if (lastActiveRef.current) {
            lastActiveRef.current = false;
            element.style.setProperty("--active", "0");
          }
          return;
        }

        if (!lastActiveRef.current) {
          lastActiveRef.current = true;
          element.style.setProperty("--active", "1");
        }

        const targetAngle =
          (180 * Math.atan2(mouseY - centerY, mouseX - centerX)) / Math.PI + 90;
        element.style.setProperty("--start", targetAngle.toFixed(1));
      },
      [inactiveZone, proximity],
    );

    useEffect(() => {
      if (disabled) return;
      const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (coarsePointer || reducedMotion) return;

      const element = containerRef.current;
      if (!element) return;

      const observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisibleRef.current = Boolean(entry?.isIntersecting);
          if (!isVisibleRef.current && lastActiveRef.current) {
            lastActiveRef.current = false;
            element.style.setProperty("--active", "0");
          }
        },
        { rootMargin: "120px" },
      );
      observer.observe(element);

      const unsubscribe = subscribePointer(handleMove);

      return () => {
        observer.disconnect();
        unsubscribe();
      };
    }, [handleMove, disabled]);

    return (
      <>
        <div
          className={cn(
            "pointer-events-none absolute -inset-px hidden rounded-[inherit] border opacity-0 transition-opacity",
            glow && "opacity-100",
            variant === "white" && "border-white",
            disabled && "!block",
          )}
        />
        <div
          ref={containerRef}
          style={
            {
              "--blur": `${blur}px`,
              "--spread": spread,
              "--start": "0",
              "--active": "0",
              "--glowingeffect-border-width": `${borderWidth}px`,
              "--repeating-conic-gradient-times": "5",
              "--gradient":
                variant === "white"
                  ? `repeating-conic-gradient(
                  from 236.84deg at 50% 50%,
                  var(--black),
                  var(--black) calc(25% / var(--repeating-conic-gradient-times))
                )`
                  : `radial-gradient(circle, #dd7bbb 10%, #dd7bbb00 20%),
                radial-gradient(circle at 40% 40%, #d79f1e 5%, #d79f1e00 15%),
                radial-gradient(circle at 60% 60%, #5a922c 10%, #5a922c00 20%), 
                radial-gradient(circle at 40% 60%, #4c7894 10%, #4c789400 20%),
                repeating-conic-gradient(
                  from 236.84deg at 50% 50%,
                  #dd7bbb 0%,
                  #d79f1e calc(25% / var(--repeating-conic-gradient-times)),
                  #5a922c calc(50% / var(--repeating-conic-gradient-times)), 
                  #4c7894 calc(75% / var(--repeating-conic-gradient-times)),
                  #dd7bbb calc(100% / var(--repeating-conic-gradient-times))
                )`,
            } as React.CSSProperties
          }
          className={cn(
            "pointer-events-none absolute inset-0 rounded-[inherit] opacity-100 transition-opacity",
            glow && "opacity-100",
            blur > 0 && "blur-[var(--blur)] ",
            className,
            disabled && "!hidden",
          )}
        >
          <div
            className={cn(
              "glow",
              "rounded-[inherit]",
              'after:content-[""] after:rounded-[inherit] after:absolute after:inset-[calc(-1*var(--glowingeffect-border-width))]',
              "after:[border:var(--glowingeffect-border-width)_solid_transparent]",
              "after:[background:var(--gradient)]",
              "after:opacity-[var(--active)] after:transition-opacity after:duration-200",
              "after:[mask-clip:padding-box,border-box]",
              "after:[mask-composite:intersect]",
              "after:[mask-image:linear-gradient(#0000,#0000),conic-gradient(from_calc((var(--start)-var(--spread))*1deg),#00000000_0deg,#fff,#00000000_calc(var(--spread)*2deg))]",
            )}
          />
        </div>
      </>
    );
  },
);

GlowingEffect.displayName = "GlowingEffect";

export { GlowingEffect };
