"use client";

import React, { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";

export function CustomCursor() {
  const [isVisible, setIsVisible] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 500, damping: 28, mass: 0.4 });
  const y = useSpring(rawY, { stiffness: 500, damping: 28, mass: 0.4 });

  useEffect(() => {
    // Only enable on non-touch desktop devices
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const move = (e: MouseEvent) => {
      rawX.set(e.clientX - 10);
      rawY.set(e.clientY - 10);
      setIsVisible((prev) => (prev ? prev : true));
    };
    const leave = () => setIsVisible(false);

    window.addEventListener("mousemove", move, { passive: true });
    document.addEventListener("mouseleave", leave);
    return () => {
      window.removeEventListener("mousemove", move);
      document.removeEventListener("mouseleave", leave);
    };
  }, [rawX, rawY]);

  if (!isVisible) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none fixed top-0 left-0 z-50 hidden h-5 w-5 rounded-full border-2 border-[#B5185F] bg-[#D0E86E]/30 md:block"
    />
  );
}
