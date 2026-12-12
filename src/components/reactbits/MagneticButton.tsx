"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { CANDY_CONFIG } from "@/config/candy";

interface MagneticButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "danger";
  className?: string;
}

export function MagneticButton({
  children,
  href,
  onClick,
  variant = "primary",
  className = "",
}: MagneticButtonProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (!CANDY_CONFIG.magneticButtons) return;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(!isTouch && !reduced);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enabled || !ref.current) return;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const rawX = (e.clientX - (left + width / 2)) * 0.22;
    const rawY = (e.clientY - (top + height / 2)) * 0.22;
    const x = Math.max(-10, Math.min(10, rawX));
    const y = Math.max(-10, Math.min(10, rawY));
    setPos({ x, y });
  };

  const handleMouseLeave = () => {
    setPos({ x: 0, y: 0 });
  };

  const variantClasses = {
    primary:
      "bg-[#D0E86E] text-[#1A2C30] border-2 border-[#1A2C30] shadow-[4px_4px_0px_#35C1C2] hover:shadow-[6px_6px_0px_#B5185F]",
    secondary:
      "bg-[#35C1C2] text-[#1A2C30] border-2 border-[#1A2C30] shadow-[4px_4px_0px_#B5185F] hover:shadow-[6px_6px_0px_#D0E86E]",
    danger:
      "bg-[#B5185F] text-[#FEFFE0] border-2 border-[#FEFFE0] shadow-[4px_4px_0px_#1A2C30] hover:shadow-[6px_6px_0px_#D0E86E]",
  };

  const content = (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: pos.x, y: pos.y }}
      transition={{ type: "spring", stiffness: 280, damping: 18 }}
      whileTap={{ scale: 0.95 }}
      className={`inline-flex items-center justify-center gap-2.5 rounded-full px-7 py-3.5 font-display text-sm sm:text-base font-bold tracking-wide uppercase transition-shadow cursor-pointer ${variantClasses[variant]} ${className}`}
    >
      <motion.span
        animate={{ x: pos.x * 0.35, y: pos.y * 0.35 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
        className="inline-flex items-center gap-2.5"
      >
        {children}
      </motion.span>
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} className="inline-block">
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className="inline-block">
      {content}
    </button>
  );
}
