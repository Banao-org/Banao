"use client";

import React, { useEffect, useRef, useState } from "react";
import { CANDY_CONFIG } from "@/config/candy";

type CursorMode = "default" | "pointer" | "text" | "grab";

export function BlobCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const blobRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!CANDY_CONFIG.blobCursor) return;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || reduced) return;

    setEnabled(true);
    document.documentElement.classList.add("candy-cursor-active");

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let animId = 0;

    const onMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX - 3}px, ${targetY - 3}px, 0)`;
      }

      const el = e.target as HTMLElement | null;
      if (!el) return;

      if (el.closest("[data-grab='true']")) {
        setMode("grab");
      } else if (el.closest("input, textarea, [contenteditable='true']")) {
        setMode("text");
      } else if (el.closest("a, button, [role='button']")) {
        setMode("pointer");
      } else {
        setMode("default");
      }
    };

    const tick = () => {
      if (!document.hidden && blobRef.current) {
        const dx = targetX - currentX;
        const dy = targetY - currentY;
        currentX += dx * 0.18;
        currentY += dy * 0.18;

        const speed = Math.min(Math.sqrt(dx * dx + dy * dy), 40);
        const angle = Math.atan2(dy, dx);
        const stretch = 1 + speed * 0.012;
        const squash = 1 / Math.sqrt(stretch);

        blobRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) rotate(${angle}rad) scale(${stretch}, ${squash})`;
      }
      animId = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    animId = requestAnimationFrame(tick);

    return () => {
      document.documentElement.classList.remove("candy-cursor-active");
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  if (!enabled) return null;

  const sizeClass =
    mode === "pointer"
      ? "h-[70px] w-[70px] bg-[#D0E86E] mix-blend-multiply opacity-90"
      : mode === "text"
      ? "h-6 w-1 rounded-sm bg-[#B5185F] opacity-90"
      : mode === "grab"
      ? "h-12 w-12 bg-[#35C1C2]/85 border-2 border-[#1A2C30]"
      : "h-7 w-7 bg-[#B5185F]/85";

  return (
    <>
      <div
        ref={blobRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-[9999] flex items-center justify-center rounded-full transition-[width,height,background-color] duration-200 ease-out ${sizeClass}`}
      >
        {mode === "grab" && (
          <span className="font-mono text-[9px] font-bold uppercase text-[#1A2C30]">
            grab
          </span>
        )}
      </div>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9999] h-1.5 w-1.5 rounded-full bg-[#1A2C30]"
      />
    </>
  );
}
