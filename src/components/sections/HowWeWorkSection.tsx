"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";

gsap.registerPlugin(ScrollTrigger);

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Discover",
    desc: "We understand how your business works and identify the problem.",
    hinglish: "Understand first.",
  },
  {
    num: "02",
    title: "Plan",
    desc: "We define features, timelines and technology.",
    hinglish: "Clear roadmap, zero guesswork.",
  },
  {
    num: "03",
    title: "Quote & Negotiate",
    desc: "We share the quote and agree on the price together.",
    hinglish: "Transparent pricing, straight talk.",
  },
  {
    num: "04",
    title: "Design",
    desc: "We design screens and test them with your team.",
    hinglish: "Effortless to see and use.",
  },
  {
    num: "05",
    title: "Build",
    desc: "We build in short cycles with regular demonstrations.",
    hinglish: "Weekly tangible progress.",
  },
  {
    num: "06",
    title: "Launch",
    desc: "We test, deploy and train your team.",
    hinglish: "Smooth takeoff, full support.",
  },
  {
    num: "07",
    title: "Support",
    desc: "We monitor, fix and improve over time.",
    hinglish: "With you even after launch.",
  },
];

export function HowWeWorkSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.style.backgroundColor = "#1A2C30";
            el.style.color = "#FEFFE0";
          }
        });
      },
      { threshold: 0.35, rootMargin: "0px 0px -15% 0px" }
    );

    cardRefs.current.forEach((card) => {
      if (card) obs.observe(card);
    });

    const ctx = gsap.context(() => {
      if (lineRef.current) {
        gsap.fromTo(
          lineRef.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 35%",
              end: "bottom 75%",
              scrub: 0.4,
            },
          }
        );
      }
    }, sectionRef);

    return () => {
      obs.disconnect();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#35C1C2] py-24 sm:py-32 px-4 sm:px-6 lg:px-10 text-[#1A2C30]"
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="mb-16 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="inline-block rounded-full bg-[#B5185F] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#FEFFE0] mb-4">
              05 / How We Work
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold leading-none tracking-tight text-[#1A2C30]">
              7 Steps.{" "}
              <span className="text-[#B5185F]">Zero Confusion.</span>
            </h2>
          </div>

          <p className="max-w-md text-base sm:text-lg text-[#1A2C30]/80">
            Let&apos;s build something new together — with a structured,
            transparent process.
          </p>
        </div>

        <div className="relative mx-auto max-w-4xl">
          {/* Vertical animated connecting line */}
          <div className="absolute left-6 top-4 bottom-4 w-1 rounded-full bg-[#1A2C30]/40 sm:left-8">
            <div
              ref={lineRef}
              className="h-full w-full origin-top rounded-full bg-[#B5185F] will-change-transform"
            />
          </div>

          <div className="space-y-6">
            {PROCESS_STEPS.map((step, idx) => (
              <motion.div
                key={step.num}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                initial={{
                  opacity: 1,
                  scale: 0.96,
                  x: idx % 2 === 0 ? -14 : 14,
                  rotate: idx % 2 === 0 ? -1 : 1,
                  backgroundColor: "#FAF6F0",
                  color: "#1A2C30",
                }}
                whileInView={{
                  opacity: 1,
                  scale: 1,
                  x: 0,
                  rotate: 0,
                  backgroundColor: "#1A2C30",
                  color: "#FEFFE0",
                }}
                whileHover={{ scale: 1.02, y: -6, rotate: idx % 2 === 0 ? -1 : 1 }}
                viewport={{ once: false, amount: 0.3 }}
                transition={{
                  backgroundColor: { duration: 0.25, ease: "easeOut" },
                  color: { duration: 0.25, ease: "easeOut" },
                  default: { type: "spring", stiffness: 300, damping: 18 },
                }}
                className="process-step-card relative flex items-start gap-6 sm:gap-10 rounded-3xl border-2 border-[#1A2C30] p-6 sm:p-8 pl-16 sm:pl-20"
              >
                {/* Step node */}
                <div className="absolute left-3.5 top-7 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#1A2C30] bg-[#D0E86E] sm:left-5.5" />

                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex items-baseline gap-3">
                      <span className="font-display text-2xl sm:text-3xl font-extrabold text-[#B5185F]">
                        {step.num}
                      </span>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold">
                        {step.title}
                      </h3>
                    </div>

                    <span className="rounded-full bg-[#B5185F] px-3 py-1 font-mono text-[11px] text-[#FEFFE0]">
                      {step.hinglish}
                    </span>
                  </div>

                  <p className="text-base sm:text-lg leading-relaxed opacity-85">
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
