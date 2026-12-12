"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";

export type ServiceAnimName = "web" | "app" | "ai" | "data" | "integrations";

// TODO: To use Lottie/Rive files later, drop .lottie/.riv files into /public/animations/
// and swap the inline SVG switch below.
export function ServiceAnimation({ name }: { name: ServiceAnimName }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(rm);
    const obs = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { threshold: 0.1 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, []);

  const play = active && !reduced;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="flex h-14 w-24 items-center justify-center rounded-xl border-[2px] border-[#1A2C30] bg-[#FEFFE0] p-2"
    >
      {name === "web" && (
        <svg width="72" height="36" viewBox="0 0 72 36" fill="none">
          <rect x="2" y="2" width="68" height="32" rx="4" stroke="#1A2C30" strokeWidth="2" />
          <motion.line
            x1="8"
            y1="10"
            x2="44"
            y2="10"
            stroke="#B5185F"
            strokeWidth="3"
            animate={play ? { pathLength: [0, 1, 1] } : undefined}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <motion.line
            x1="8"
            y1="18"
            x2="62"
            y2="18"
            stroke="#35C1C2"
            strokeWidth="3"
            animate={play ? { pathLength: [0, 1, 1] } : undefined}
            transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
          />
        </svg>
      )}

      {name === "app" && (
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
          <rect x="10" y="2" width="20" height="36" rx="4" stroke="#1A2C30" strokeWidth="2" />
          <motion.rect
            x="14"
            y="8"
            width="12"
            height="18"
            rx="2"
            fill="#35C1C2"
            animate={play ? { y: [8, 12, 8] } : undefined}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
        </svg>
      )}

      {name === "ai" && (
        <div className="flex items-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              animate={play ? { y: [0, -4, 0] } : undefined}
              transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
              className="h-2.5 w-2.5 rounded-full border border-[#1A2C30] bg-[#B5185F]"
            />
          ))}
        </div>
      )}

      {name === "data" && (
        <div className="flex h-9 items-end gap-1.5">
          {[40, 80, 60, 100].map((h, i) => (
            <motion.div
              key={i}
              animate={play ? { height: [`${h * 0.5}%`, `${h}%`, `${h * 0.5}%`] } : undefined}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.15 }}
              style={{ height: `${h}%` }}
              className={`w-2.5 rounded-t border border-[#1A2C30] ${
                i === 3 ? "bg-[#B5185F]" : "bg-[#35C1C2]"
              }`}
            />
          ))}
        </div>
      )}

      {name === "integrations" && (
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-[#1A2C30] bg-[#35C1C2]" />
          <motion.span
            animate={play ? { scaleX: [0.5, 1, 0.5] } : undefined}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="h-[2.5px] w-5 bg-[#B5185F]"
          />
          <span className="h-3.5 w-3.5 rounded border border-[#1A2C30] bg-[#D0E86E]" />
        </div>
      )}
    </div>
  );
}
