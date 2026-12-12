"use client";

import React from "react";

const TICKER_ITEMS = [
  "MADE TO MAKE THINGS BETTER",
  "THINK. BUILD. BANAO!",
  "LESS BORING WORK. MORE BUILDING.",
  "NO WORKAROUNDS, PROPER SOLUTIONS.",
  "TECHNOLOGY THAT ACTUALLY WORKS",
  "LET'S BUILD SOMETHING NEW",
];

interface LogoLoopProps {
  className?: string;
  bgClass?: string;
  textClass?: string;
}

export function LogoLoop({
  className = "",
  bgClass = "bg-[#FE7E3C]",
  textClass = "text-[#1A2C30]",
}: LogoLoopProps) {
  return (
    <div
      className={`relative w-full overflow-hidden border-y-2 border-[#1A2C30] py-3.5 ${bgClass} ${textClass} ${className}`}
    >
      <div className="flex w-max animate-marquee whitespace-nowrap">
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
          <div key={idx} className="flex items-center gap-6 px-6">
            <span className="font-mono text-xs sm:text-sm font-bold tracking-widest uppercase">
              {item}
            </span>
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-current" />
          </div>
        ))}
      </div>
    </div>
  );
}
