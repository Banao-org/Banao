"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDownRight } from "lucide-react";
import { MagneticButton } from "@/components/reactbits/MagneticButton";
import { BUILD_LOG_LINES, BUILD_REQUESTS } from "@/content/buildRequests";

const BuildResultView = dynamic(
  () =>
    import("@/components/hero-builder/BuildResults").then(
      (m) => m.BuildResultView
    ),
  { ssr: false }
);

type LoopPhase = "typing" | "log" | "result" | "exit";

export function HeroSection() {
  const [wordIdx, setWordIdx] = useState(0);
  const [prevWordIdx, setPrevWordIdx] = useState(0);
  const [hasShownFirst, setHasShownFirst] = useState(false);
  const [typedChars, setTypedChars] = useState(0);
  const [phase, setPhase] = useState<LoopPhase>("typing");
  const [logCount, setLogCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const isVisibleRef = useRef(true);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(rm);

    // Preload BuildResults chunk right after first paint
    const preload = () => {
      import("@/components/hero-builder/BuildResults");
    };
    if ("requestIdleCallback" in window) {
      (window as Window & { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(preload);
    } else {
      setTimeout(preload, 200);
    }

    const obs = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) obs.observe(sectionRef.current);
    return () => obs.disconnect();
  }, []);

  // Reduced motion: simple 5s cross-fade between finished frames
  useEffect(() => {
    if (!reducedMotion) return;
    setPhase("result");
    const t = setInterval(() => {
      if (!isVisibleRef.current || document.hidden) return;
      setWordIdx((prev) => (prev + 1) % BUILD_REQUESTS.length);
    }, 5000);
    return () => clearInterval(t);
  }, [reducedMotion]);

  // Single state-machine loop for typing -> log -> result -> exit -> next word
  useEffect(() => {
    if (reducedMotion) return;
    const currentWord = BUILD_REQUESTS[wordIdx].label;
    let timer: ReturnType<typeof setTimeout>;

    const schedule = (fn: () => void, ms: number) => {
      timer = setTimeout(() => {
        if (!isVisibleRef.current || document.hidden) {
          schedule(fn, 250);
          return;
        }
        fn();
      }, ms);
    };

    if (phase === "typing") {
      if (typedChars < currentWord.length) {
        schedule(() => setTypedChars((c) => c + 1), 50);
      } else {
        setLogCount(1);
        schedule(() => setPhase("log"), 150);
      }
    } else if (phase === "log") {
      if (logCount < BUILD_LOG_LINES.length) {
        schedule(() => setLogCount((c) => c + 1), 220);
      } else {
        setHasShownFirst(true);
        setPrevWordIdx(wordIdx);
        schedule(() => setPhase("result"), 200);
      }
    } else if (phase === "result") {
      schedule(() => setPhase("exit"), 3500);
    } else if (phase === "exit") {
      schedule(() => {
        setTypedChars(0);
        setLogCount(0);
        setWordIdx((prev) => (prev + 1) % BUILD_REQUESTS.length);
        setPhase("typing");
      }, 250);
    }

    return () => clearTimeout(timer);
  }, [phase, typedChars, logCount, wordIdx, reducedMotion]);

  const activeItem = BUILD_REQUESTS[wordIdx];
  const displayTyped = reducedMotion
    ? activeItem.label
    : activeItem.label.slice(0, typedChars);

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-[#F5F0EA] pt-24 pb-12 sm:pt-28 sm:pb-16 px-4 sm:px-6 lg:px-10 text-[#1A2C30]"
    >
      {/* Screen-reader static description */}
      <p className="sr-only">
        Banao! &amp; Co. builds customer portals, AI chatbots, booking apps,
        sales dashboards, ERP connections, and company websites.
      </p>

      <div className="mx-auto grid w-full max-w-7xl items-center gap-7 sm:gap-10 lg:grid-cols-12">
        {/* Left Side: Headline, Request Bar, Passive Chips & CTAs */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6">
          <div>
            <h1 className="font-display text-[2.15rem] sm:text-5xl xl:text-[3.5rem] font-extrabold leading-[1.02] tracking-tight">
              Tell us what you need.{" "}
              <span className="text-[#B5185F]">We&apos;ll build it.</span>
            </h1>
            <p className="mt-3 sm:mt-4 max-w-lg text-sm sm:text-lg text-[#1A2C30]/80">
              Banao! &amp; Co. is a tech team for websites, apps, AI and
              automation.
            </p>
          </div>

          {/* Outlined Request Bar */}
          <div className="rounded-2xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] px-4 py-3.5 sm:px-5 sm:py-4 shadow-[5px_5px_0px_#35C1C2] sm:shadow-[6px_6px_0px_#35C1C2]">
            <p className="font-mono text-xs sm:text-base font-bold">
              My business needs a{" "}
              <span className="border-b-2 border-[#B5185F] text-[#B5185F]">
                {displayTyped || " "}
              </span>
            </p>
          </div>

          {/* 6 Passive Indicator Chips */}
          <div className="flex flex-wrap gap-2">
            {BUILD_REQUESTS.map((item, idx) => {
              const isActive = idx === wordIdx;
              return (
                <span
                  key={item.id}
                  className={`rounded-full border-[2px] border-[#1A2C30] px-3 py-1 sm:px-3.5 sm:py-1.5 font-mono text-[11px] sm:text-xs font-bold transition-transform ${
                    isActive
                      ? "bg-[#D0E86E] text-[#1A2C30] -translate-y-0.5 shadow-[3px_3px_0px_#1A2C30]"
                      : "bg-[#FEFFE0] text-[#1A2C30]/75"
                  }`}
                >
                  {item.label}
                </span>
              );
            })}
          </div>

          {/* Existing CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <MagneticButton
              href="#contact"
              variant="primary"
              className="!px-5 !py-2.5 !text-xs"
            >
              LET&apos;S BUILD SOMETHING
              <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>
            <MagneticButton
              href="#services"
              variant="secondary"
              className="!px-5 !py-2.5 !text-xs"
            >
              EXPLORE SERVICES
            </MagneticButton>
          </div>
        </div>

        {/* Right Side: Autonomous Build Window */}
        <div className="lg:col-span-6">
          <div className="rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] shadow-[6px_6px_0px_#B5185F] overflow-hidden">
            {/* Title Bar */}
            <div className="flex items-center justify-between border-b-[2.5px] border-[#1A2C30] bg-[#F5F0EA] px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full border border-[#1A2C30] bg-[#B5185F]" />
                <span className="h-3 w-3 rounded-full border border-[#1A2C30] bg-[#D0E86E]" />
                <span className="h-3 w-3 rounded-full border border-[#1A2C30] bg-[#35C1C2]" />
              </div>
              <span className="font-mono text-xs font-bold uppercase text-[#1A2C30]">
                {activeItem.fileName}
              </span>
              <span className="w-10" />
            </div>

            {/* Window Body */}
            <div className="min-h-[260px] sm:min-h-[300px] p-4 sm:p-6 flex flex-col justify-between">
              {phase === "typing" && !hasShownFirst && (
                <div
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(26,44,48,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(26,44,48,0.06) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                  }}
                  className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed border-[#1A2C30]/25 p-6"
                >
                  <p className="font-mono text-sm text-[#1A2C30]/70">
                    preparing {activeItem.label}...
                    <span className="ml-1 inline-block h-4 w-2 bg-[#B5185F] animate-pulse align-middle" />
                  </p>
                </div>
              )}

              {phase === "typing" && hasShownFirst && (
                <div className="flex flex-1 flex-col justify-between space-y-5 opacity-60 transition-opacity duration-200">
                  <BuildResultView
                    id={BUILD_REQUESTS[prevWordIdx].id}
                    reducedMotion={reducedMotion}
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1A2C30]/15 pt-4">
                    <span className="rounded-full border-[2px] border-[#1A2C30] bg-[#D0E86E] px-3 py-1 font-mono text-[11px] font-bold">
                      Built with: {BUILD_REQUESTS[prevWordIdx].service}
                    </span>
                  </div>
                </div>
              )}

              {phase === "log" && (
                <div className="flex-1 rounded-2xl bg-[#1A2C30] p-5 font-mono text-xs sm:text-sm text-[#FEFFE0] space-y-2.5">
                  {BUILD_LOG_LINES.slice(0, logCount).map((line, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="text-[#D0E86E]"
                    >
                      {line}
                    </motion.div>
                  ))}
                </div>
              )}

              <AnimatePresence mode="wait">
                {(phase === "result" || phase === "exit") && (
                  <motion.div
                    key={activeItem.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={
                      phase === "exit"
                        ? { opacity: 0, scale: 0.94 }
                        : { opacity: 1, scale: 1 }
                    }
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="flex flex-1 flex-col justify-between space-y-5"
                  >
                    <BuildResultView
                      id={activeItem.id}
                      reducedMotion={reducedMotion}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1A2C30]/15 pt-4">
                      <span className="rounded-full border-[2px] border-[#1A2C30] bg-[#D0E86E] px-3 py-1 font-mono text-[11px] font-bold">
                        Built with: {activeItem.service}
                      </span>
                      <a
                        href="#contact"
                        className="font-mono text-xs font-bold text-[#B5185F] hover:underline"
                      >
                        See how we&apos;d build yours →
                      </a>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
