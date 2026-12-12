"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { CANDY_CONFIG } from "@/config/candy";

interface DaisySpec {
  id: string;
  top: string;
  left?: string;
  right?: string;
  size: number;
  petal: string;
  center: string;
  duration: number;
  depth: number;
}

const DAISIES: DaisySpec[] = [
  { id: "d1", top: "14%", left: "4%", size: 54, petal: "#D0E86E", center: "#B5185F", duration: 28, depth: 0.6 },
  { id: "d2", top: "28%", right: "5%", size: 64, petal: "#35C1C2", center: "#FEFFE0", duration: 34, depth: 1.0 },
  { id: "d3", top: "48%", left: "6%", size: 46, petal: "#B5185F", center: "#D0E86E", duration: 24, depth: 0.5 },
  { id: "d4", top: "66%", right: "4%", size: 58, petal: "#FEFFE0", center: "#35C1C2", duration: 38, depth: 0.8 },
  { id: "d5", top: "82%", left: "8%", size: 50, petal: "#D0E86E", center: "#1A2C30", duration: 30, depth: 0.7 },
  { id: "d6", top: "91%", right: "10%", size: 44, petal: "#B5185F", center: "#FEFFE0", duration: 26, depth: 0.9 },
];

function DaisySvg({ size, petal, center }: { size: number; petal: string; center: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
      {[0, 72, 144, 216, 288].map((deg) => (
        <circle
          key={deg}
          cx="50"
          cy="24"
          r="18"
          fill={petal}
          transform={`rotate(${deg} 50 50)`}
        />
      ))}
      <circle cx="50" cy="50" r="16" fill={center} />
    </svg>
  );
}

export function FloatingDaisies() {
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    if (!CANDY_CONFIG.floatingDaisies) return;
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    setReduced(rm);
    if (rm || isTouch) return;

    const onMove = (e: MouseEvent) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      setMouse({ x: nx * 15, y: ny * 15 });
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  if (!CANDY_CONFIG.floatingDaisies || reduced) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {DAISIES.map((d) => (
        <motion.div
          key={d.id}
          style={{
            top: d.top,
            left: d.left,
            right: d.right,
          }}
          animate={{
            x: mouse.x * d.depth,
            y: mouse.y * d.depth,
            rotate: 360,
          }}
          transition={{
            rotate: { duration: d.duration, repeat: Infinity, ease: "linear" },
            x: { type: "spring", stiffness: 60, damping: 20 },
            y: { type: "spring", stiffness: 60, damping: 20 },
          }}
          whileHover={{ scale: 1.2, rotate: "+=45" }}
          whileTap={{ scale: 0.85 }}
          className="pointer-events-auto absolute opacity-35 hover:opacity-80 transition-opacity cursor-pointer"
        >
          <DaisySvg size={d.size} petal={d.petal} center={d.center} />
        </motion.div>
      ))}
    </div>
  );
}
