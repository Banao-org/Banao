"use client";

import React from "react";
import { motion } from "motion/react";
import { TextScatter } from "@/components/reactbits/TextScatter";

const PILLARS = [
  {
    num: "01",
    title: "Understanding business problems first",
    desc: "We understand how your business works before choosing the tech.",
    bg: "bg-[#B5185F]",
    text: "text-[#FEFFE0]",
  },
  {
    num: "02",
    title: "Building around actual workflows",
    desc: "No forcing your team into rigid templates. Software adapts to you.",
    bg: "bg-[#35C1C2]",
    text: "text-[#1A2C30]",
  },
  {
    num: "03",
    title: "Simplifying repetitive work",
    desc: "Leave repetitive work to systems. Your team deserves better.",
    bg: "bg-[#D0E86E]",
    text: "text-[#1A2C30]",
  },
  {
    num: "04",
    title: "Connecting disconnected tools",
    desc: "Spreadsheets, ERPs, CRMs — all connected into one seamless flow.",
    bg: "bg-[#FEFFE0]",
    text: "text-[#1A2C30]",
  },
  {
    num: "05",
    title: "Creating practical & useful technology",
    desc: "No quick workarounds, only proper solutions built to last and scale.",
    bg: "bg-[#1A2C30]",
    text: "text-[#FEFFE0]",
  },
];

export function WhyBanaoSection() {
  return (
    <section
      id="why-banao"
      className="relative overflow-hidden bg-[#F3ECE1] py-24 sm:py-32 px-4 sm:px-6 lg:px-10 text-[#1A2C30]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 max-w-4xl">
          <span className="inline-block rounded-full bg-[#B5185F] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#FEFFE0] mb-5">
            04 / Why Banao! &amp; Co.
          </span>
          <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-extrabold leading-[1.05] tracking-tight">
            <TextScatter text="Technology shouldn't just look impressive," />{" "}
            <span className="text-[#35C1C2]">it should be useful.</span>
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PILLARS.map((pillar, idx) => (
            <motion.div
              key={pillar.num}
              initial={{
                opacity: 0,
                scale: 0.9,
                y: 28,
                x: idx % 2 === 0 ? -18 : 18,
                rotate: idx % 2 === 0 ? -2.5 : 2.5,
              }}
              whileInView={{ opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: "spring", stiffness: 320, damping: 16 }}
              whileHover={{
                scale: 1.05,
                y: -14,
                x: idx % 2 === 0 ? -4 : 4,
                rotate: idx % 2 === 0 ? -3.5 : 3.5,
                transition: { type: "spring", stiffness: 360, damping: 16 },
              }}
              className={`flex flex-col justify-between rounded-3xl border-2 border-[#1A2C30] p-7 sm:p-8 transition-shadow hover:z-10 hover:shadow-[10px_10px_0px_#D0E86E] cursor-pointer ${pillar.bg} ${pillar.text} ${
                idx === 4 ? "sm:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="flex items-center justify-between mb-6">
                <span className="font-display text-4xl font-extrabold opacity-80">
                  {pillar.num}
                </span>
                <span className="h-3 w-3 rounded-full bg-current opacity-60" />
              </div>

              <div>
                <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug mb-3">
                  {pillar.title}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed opacity-90">
                  {pillar.desc}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
