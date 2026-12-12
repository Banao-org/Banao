"use client";

import React from "react";
import { motion } from "motion/react";

interface TextScatterProps {
  text: string;
  className?: string;
  delay?: number;
}

const HAS_DEVANAGARI = /[\u0900-\u097F]/;

export function TextScatter({
  text,
  className = "",
  delay = 0,
}: TextScatterProps) {
  const words = text.split(" ");

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.28em] ${className}`}>
      {words.map((word, wIdx) => {
        // Keep Devanagari words intact so matras and conjuncts (like क्यों, रखें)
        // never break into dotted circles.
        if (HAS_DEVANAGARI.test(word)) {
          const seed = (wIdx * 7) % 10;
          const initialY = seed % 2 === 0 ? -24 - seed * 2 : 24 + seed * 2;
          const initialRotate = seed % 2 === 0 ? -6 : 6;

          return (
            <motion.span
              key={wIdx}
              initial={{
                opacity: 0,
                y: initialY,
                rotate: initialRotate,
              }}
              whileInView={{
                opacity: 1,
                y: 0,
                rotate: 0,
              }}
              viewport={{ once: true, amount: 0.4 }}
              whileHover={{
                y: -6,
                rotate: seed % 2 === 0 ? 4 : -4,
                color: "#D0E86E",
                transition: { type: "spring", stiffness: 420, damping: 14 },
              }}
              transition={{
                duration: 0.55,
                delay: delay + wIdx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="inline-block whitespace-nowrap cursor-default transition-colors"
            >
              {word}
            </motion.span>
          );
        }

        return (
          <span key={wIdx} className="inline-flex whitespace-nowrap">
            {word.split("").map((char, cIdx) => {
              const seed = (wIdx * 7 + cIdx * 13) % 10;
              const initialY =
                seed % 2 === 0 ? -28 - seed * 3 : 28 + seed * 3;
              const initialRotate = seed % 2 === 0 ? -12 - seed : 12 + seed;

              return (
                <motion.span
                  key={`${wIdx}-${cIdx}`}
                  initial={{
                    opacity: 0,
                    y: initialY,
                    rotate: initialRotate,
                  }}
                  whileInView={{
                    opacity: 1,
                    y: 0,
                    rotate: 0,
                  }}
                  viewport={{ once: true, amount: 0.4 }}
                  whileHover={{
                    y: -8,
                    rotate: seed % 2 === 0 ? 8 : -8,
                    color: "#D0E86E",
                    transition: { type: "spring", stiffness: 420, damping: 14 },
                  }}
                  transition={{
                    duration: 0.55,
                    delay: delay + (wIdx * 4 + cIdx) * 0.025,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="inline-block cursor-default transition-colors"
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}
