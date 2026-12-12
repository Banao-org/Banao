"use client";

import React from "react";
import { motion } from "motion/react";

export function DaisySpinner({ size = 36 }: { size?: number }) {
  return (
    <motion.div
      animate={{ rotate: 360 }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
      className="inline-flex items-center justify-center"
      aria-label="Loading"
    >
      <svg width={size} height={size} viewBox="0 0 100 100" fill="none">
        {[0, 72, 144, 216, 288].map((deg) => (
          <circle
            key={deg}
            cx="50"
            cy="24"
            r="18"
            fill="#35C1C2"
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="16" fill="#B5185F" />
      </svg>
    </motion.div>
  );
}
