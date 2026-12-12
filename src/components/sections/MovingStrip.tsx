"use client";

import React from "react";

// TODO: Update tech names as needed
const ROW_1 = [
  "Next.js",
  "बनाओ",
  "React Native",
  "બનાવો",
  "Python",
  "বানাও",
  "Node.js",
  "బనావో",
];

const ROW_2 = [
  "PostgreSQL",
  "ಬನಾವೋ",
  "AWS",
  "ബനാവോ",
  "LangChain",
  "ବନାଓ",
  "TypeScript",
  "ਬਣਾਓ",
];

export function MovingStrip() {
  return (
    <div className="w-full overflow-hidden select-none">
      {/* Row 1: Strong Cyan */}
      <div className="border-y-[2.5px] border-[#1A2C30] bg-[#35C1C2] py-2.5 overflow-hidden">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          {[...ROW_1, ...ROW_1].map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-5 px-5 font-mono text-xs sm:text-sm font-bold uppercase tracking-widest text-[#1A2C30]"
            >
              <span>{item}</span>
              <span className="text-[#B5185F]">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Row 2: Cherry Rose */}
      <div className="border-b-[2.5px] border-[#1A2C30] bg-[#B5185F] py-2.5 overflow-hidden">
        <div
          className="flex w-max animate-marquee whitespace-nowrap"
          style={{ animationDirection: "reverse" }}
        >
          {[...ROW_2, ...ROW_2].map((item, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-5 px-5 font-mono text-xs sm:text-sm font-bold uppercase tracking-widest text-[#FEFFE0]"
            >
              <span>{item}</span>
              <span className="text-[#D0E86E]">•</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
