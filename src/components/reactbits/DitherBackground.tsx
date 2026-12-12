"use client";

import React, { useEffect, useRef } from "react";

interface DitherBackgroundProps {
  className?: string;
  opacity?: number;
}

export function DitherBackground({
  className = "",
  opacity = 0.22,
}: DitherBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationFrameId: number;
    let time = 0;

    // 4x4 Bayer matrix for retro-futurist dither pattern
    const bayer4x4 = [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      // Render at lower resolution for crisp retro dithered pixels
      const scale = 0.25;
      canvas.width = Math.max(120, Math.floor(parent.clientWidth * scale));
      canvas.height = Math.max(120, Math.floor(parent.clientHeight * scale));
    };

    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const { width, height } = canvas;
      const imgData = ctx.createImageData(width, height);
      const data = imgData.data;

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const nx = x / width;
          const ny = y / height;

          // Organic wave interference
          const v =
            Math.sin(nx * 5.0 + time * 0.7) * 0.35 +
            Math.cos(ny * 4.0 - time * 0.5) * 0.35 +
            Math.sin((nx + ny) * 3.0 + time * 0.4) * 0.3;

          const normalized = (v + 1) * 0.5;
          const threshold = (bayer4x4[y % 4][x % 4] + 0.5) / 16;

          const idx = (y * width + x) * 4;
          if (normalized > threshold + 0.15) {
            // Burnt Orange (#FE7E3C)
            data[idx] = 254;
            data[idx + 1] = 126;
            data[idx + 2] = 60;
            data[idx + 3] = 255;
          } else if (normalized > threshold - 0.15) {
            // Blue Lagoon (#0E6873)
            data[idx] = 14;
            data[idx + 1] = 104;
            data[idx + 2] = 115;
            data[idx + 3] = 255;
          } else {
            // Black Pearl (#1A2C30)
            data[idx] = 26;
            data[idx + 1] = 44;
            data[idx + 2] = 48;
            data[idx + 3] = 255;
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);

      if (!prefersReducedMotion) {
        time += 0.03;
        animationFrameId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener("resize", resize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ opacity, imageRendering: "pixelated" }}
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
