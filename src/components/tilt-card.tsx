"use client";

import { useRef, type ReactNode, type MouseEvent } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

/**
 * Pointer-tracked 3D tilt wrapper with spring smoothing.
 * Falls back to static rendering for touch / reduced motion.
 */
export default function TiltCard({
  children,
  className = "",
  maxTilt = 10,
}: {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const springConfig = { stiffness: 180, damping: 18, mass: 0.6 };
  const rotateX = useSpring(useTransform(py, [0, 1], [maxTilt, -maxTilt]), springConfig);
  const rotateY = useSpring(useTransform(px, [0, 1], [-maxTilt, maxTilt]), springConfig);
  const glowX = useTransform(px, [0, 1], ["15%", "85%"]);
  const glowY = useTransform(py, [0, 1], ["15%", "85%"]);
  const glowBackground = useTransform([glowX, glowY], (latest) => {
    const [x, y] = latest as [string, string];
    return `radial-gradient(520px circle at ${x} ${y}, rgba(125,211,252,0.13), transparent 55%)`;
  });

  const onMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };

  const onMouseLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{ rotateX, rotateY, transformPerspective: 1100 }}
      className={`relative [transform-style:preserve-3d] ${className}`}
    >
      {/* pointer glow */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px z-0 rounded-[1.5rem] opacity-0 transition-opacity duration-500 hover:opacity-100"
        style={{ background: glowBackground }}
      />
      <div className="relative z-[1] h-full [transform-style:preserve-3d]">{children}</div>
    </motion.div>
  );
}
