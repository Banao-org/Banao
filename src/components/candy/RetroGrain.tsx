"use client";

import React from "react";
import { CANDY_CONFIG } from "@/config/candy";

export function RetroGrain() {
  if (!CANDY_CONFIG.retroGrain) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9990] opacity-[0.05]"
    >
      <svg className="h-full w-full">
        <filter id="banao-retro-grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#banao-retro-grain)" />
      </svg>
    </div>
  );
}
