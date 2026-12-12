"use client";

import React, { useEffect, useRef } from "react";

interface WavesCanvasProps {
  className?: string;
  lineColor?: string;
  accentColor?: string;
}

export function WavesCanvas({
  className = "",
  lineColor = "rgba(14, 104, 115, 0.45)",
  accentColor = "rgba(254, 126, 60, 0.35)",
}: WavesCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animId: number;
    let time = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove);

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const rows = 14;
      const spacing = height / (rows + 1);

      for (let r = 1; r <= rows; r++) {
        ctx.beginPath();
        ctx.strokeStyle = r % 4 === 0 ? accentColor : lineColor;
        ctx.lineWidth = r % 4 === 0 ? 1.8 : 1.1;

        const baseY = r * spacing;

        for (let x = 0; x <= width; x += 18) {
          const dx = x - mouseRef.current.x;
          const dy = baseY - mouseRef.current.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const influence = Math.max(0, 1 - dist / 220);

          const wave =
            Math.sin(x * 0.008 + time + r * 0.4) * 14 +
            Math.cos(x * 0.015 - time * 0.8) * 6;
          const push = influence * Math.sin(dist * 0.04) * 28;

          const y = baseY + wave + push;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        time += 0.02;
        animId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [lineColor, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
