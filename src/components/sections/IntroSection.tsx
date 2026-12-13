"use client";

import React from "react";
import { motion } from "motion/react";
import { TextScatter } from "@/components/reactbits/TextScatter";

export function IntroSection() {
  return (
    <section
      id="think"
      className="relative overflow-hidden bg-[#35C1C2] py-24 sm:py-32 px-4 sm:px-6 lg:px-10 text-[#1A2C30]"
    >
      {/* Decorative flat geometric shapes */}
      <div
        aria-hidden="true"
        className="animate-float-slow pointer-events-none absolute -top-12 -right-12 h-48 w-48 rounded-full bg-[#D0E86E]"
      />
      <div
        aria-hidden="true"
        className="animate-float-reverse pointer-events-none absolute bottom-10 -left-10 h-32 w-32 rotate-12 rounded-3xl bg-[#1A2C30]"
      />

      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-8">
          <span className="rounded-full bg-[#B5185F] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#FEFFE0]">
            02 / How We Think
          </span>
        </div>

        <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight max-w-5xl text-[#1A2C30]">
          <TextScatter text="Every business has a problem." />{" "}
          <span className="text-[#B5185F]">
            We find a better way to solve it.
          </span>
        </h2>

        {/* Scroll-Expand inspired interactive block */}
        <motion.div
          initial={{ scale: 0.94, opacity: 0, y: 30 }}
          whileInView={{ scale: 1, opacity: 1, y: 0 }}
          whileHover={{ scale: 1.02, y: -6, rotate: -0.5 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 sm:mt-12 grid gap-6 rounded-3xl border-2 border-[#1A2C30] bg-[#1A2C30] p-6 sm:p-12 lg:grid-cols-12 shadow-[5px_5px_0px_#35C1C2] sm:shadow-[8px_8px_0px_#35C1C2]"
        >
          <div className="lg:col-span-7 space-y-5">
            <p className="font-mono text-xs uppercase tracking-widest text-[#D0E86E]">
              Our Core Philosophy
            </p>
            <p className="font-display text-2xl sm:text-3xl md:text-4xl font-bold leading-snug text-[#FAF6F0]">
              &ldquo;We choose technology only after understanding how your
              business works.&rdquo;
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center gap-4 border-t border-[#FAF6F0]/15 pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <p className="text-base sm:text-lg leading-relaxed text-[#F5EFE6]/85">
              What takes hours today, we make happen in minutes by mapping
              your actual workflows first.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
