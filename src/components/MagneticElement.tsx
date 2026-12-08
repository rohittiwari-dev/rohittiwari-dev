"use client";

import { useThrottler } from "@tanstack/react-pacer";
import { motion, useMotionValue, useSpring } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

interface MagneticElementProps {
  children: ReactNode;
  className?: string;
  strength?: number; // How far it pulls (e.g., 20px)
}

export default function MagneticElement({
  children,
  className = "",
  strength = 15,
}: MagneticElementProps) {
  const ref = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const [disabled, setDisabled] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { damping: 15, stiffness: 150, mass: 0.1 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (coarse || reduced) {
      setDisabled(true);
    }
  }, []);

  const throttler = useThrottler(
    (clientX: number, clientY: number) => {
      const rect = rectRef.current ?? ref.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;
      rectRef.current = rect;

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      x.set(((clientX - centerX) / rect.width) * strength);
      y.set(((clientY - centerY) / rect.height) * strength);
    },
    { wait: 16, leading: true, trailing: true },
  );

  const handleMouseEnter = () => {
    if (disabled || !ref.current) return;
    rectRef.current = ref.current.getBoundingClientRect();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    throttler.maybeExecute(e.clientX, e.clientY);
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    throttler.cancel();
    x.set(0);
    y.set(0);
  };

  if (disabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{ x: springX, y: springY }}
    >
      {children}
    </motion.div>
  );
}
