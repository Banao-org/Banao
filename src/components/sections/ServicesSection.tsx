"use client";

import React from "react";
import { FlexCarousel } from "@/components/reactbits/FlexCarousel";

export function ServicesSection() {
  return (
    <section
      id="services"
      className="relative bg-[#B5185F] py-24 sm:py-32 px-4 sm:px-6 lg:px-10 text-[#FEFFE0] matte-grain"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-block rounded-full bg-[#35C1C2] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#1A2C30] mb-4">
              03 / Our Services
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold leading-none tracking-tight">
              What Should We{" "}
              <span className="text-[#D0E86E]">Build For You?</span>
            </h2>
          </div>

          <p className="max-w-md text-base sm:text-lg text-[#F5EFE6]/80">
            Hover or click any panel to explore. Practical technology built
            around your business.
          </p>
        </div>

        <FlexCarousel />
      </div>
    </section>
  );
}
