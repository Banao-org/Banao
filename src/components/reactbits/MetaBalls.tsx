"use client";

import React from "react";
import { motion } from "motion/react";

interface MetaBallsProps {
  className?: string;
}

export function MetaBalls({ className = "" }: MetaBallsProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Matte organic blobs with SVG gooey filter */}
      <svg className="hidden">
        <defs>
          <filter id="banao-goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -9"
              result="goo"
            />
            <feBlend in="SourceGraphic" in2="goo" />
          </filter>
        </defs>
      </svg>

      <div
        className="relative h-full w-full"
        style={{ filter: "url(#banao-goo)" }}
      >
        <motion.div
          animate={{
            x: [0, 60, -30, 0],
            y: [0, -45, 35, 0],
            scale: [1, 1.12, 0.94, 1],
          }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-16 right-[10%] h-64 w-64 rounded-full bg-[#35C1C2]/70 md:h-80 md:w-80"
        />
        <motion.div
          animate={{
            x: [0, -50, 40, 0],
            y: [0, 50, -30, 0],
            scale: [1, 0.9, 1.15, 1],
          }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[22%] right-[22%] h-48 w-48 rounded-full bg-[#B5185F]/75 md:h-64 md:w-64"
        />
        <motion.div
          animate={{
            x: [0, 40, -55, 0],
            y: [0, -30, 45, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[12%] left-[8%] h-44 w-44 rounded-full bg-[#D0E86E]/70 md:h-56 md:w-56"
        />
        <motion.div
          animate={{
            x: [0, -35, 25, 0],
            y: [0, 35, -25, 0],
          }}
          transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-[24%] left-[22%] h-36 w-36 rounded-full bg-[#35C1C2]/55 md:h-48 md:w-48"
        />
      </div>
    </div>
  );
}
