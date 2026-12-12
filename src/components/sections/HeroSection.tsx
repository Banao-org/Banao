"use client";

import React, { memo, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDownRight, RotateCcw } from "lucide-react";
import { MagneticButton } from "@/components/reactbits/MagneticButton";
import {
  BUILD_LOG_LINES,
  BUILD_REQUESTS,
  BuildRequestItem,
} from "@/content/buildRequests";
import { BuildResultView } from "@/components/hero-builder/BuildResults";

type BuildPhase = "idle" | "building" | "done";

const TypewriterBlank = memo(function TypewriterBlank({
  reducedMotion,
}: {
  reducedMotion: boolean;
}) {
  const [typedText, setTypedText] = useState("customer portal");
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setTypedText("customer portal");
      return;
    }

    let isVisible = true;
    const obs = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    if (spanRef.current) obs.observe(spanRef.current);

    let wordIdx = 0;
    let charIdx = 0;
    let deleting = false;

    const tick = setInterval(() => {
      if (!isVisible || document.hidden) return;
      const target = BUILD_REQUESTS[wordIdx].label;
      if (!deleting) {
        charIdx++;
        setTypedText(target.slice(0, charIdx));
        if (charIdx >= target.length) deleting = true;
      } else {
        charIdx--;
        setTypedText(target.slice(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          wordIdx = (wordIdx + 1) % BUILD_REQUESTS.length;
        }
      }
    }, 95);

    return () => {
      obs.disconnect();
      clearInterval(tick);
    };
  }, [reducedMotion]);

  return (
    <span
      ref={spanRef}
      className="border-b-2 border-[#B5185F] text-[#B5185F]"
    >
      {typedText || " "}
    </span>
  );
});

export function HeroSection() {
  const [selected, setSelected] = useState<BuildRequestItem | null>(null);
  const [phase, setPhase] = useState<BuildPhase>("idle");
  const [logCount, setLogCount] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const buildTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    return () => {
      if (buildTimerRef.current) clearInterval(buildTimerRef.current);
    };
  }, []);

  const startBuild = (item: BuildRequestItem) => {
    if (buildTimerRef.current) {
      clearInterval(buildTimerRef.current);
      buildTimerRef.current = null;
    }

    setSelected(item);
    if (reducedMotion) {
      setPhase("done");
      return;
    }

    setPhase("building");
    setLogCount(1);

    const isMobile = window.innerWidth < 768;
    const stepMs = isMobile ? 450 : 650;

    let step = 1;
    buildTimerRef.current = setInterval(() => {
      step++;
      if (step <= BUILD_LOG_LINES.length) {
        setLogCount(step);
      } else {
        if (buildTimerRef.current) {
          clearInterval(buildTimerRef.current);
          buildTimerRef.current = null;
        }
        setPhase("done");
      }
    }, stepMs);
  };

  const handleReset = () => {
    if (buildTimerRef.current) {
      clearInterval(buildTimerRef.current);
      buildTimerRef.current = null;
    }
    setSelected(null);
    setPhase("idle");
    setLogCount(0);
  };

  const activeItem = selected ?? BUILD_REQUESTS[0];

  return (
    <section className="relative flex min-h-svh flex-col justify-center overflow-hidden bg-[#F5F0EA] pt-28 pb-16 px-4 sm:px-6 lg:px-10 text-[#1A2C30]">
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
        {/* Left Side: Headline, Request Bar, Chips & CTAs */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <h1 className="font-display text-4xl sm:text-5xl xl:text-[3.5rem] font-extrabold leading-[1.02] tracking-tight">
              Tell us what you need.{" "}
              <span className="text-[#B5185F]">We&apos;ll build it.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base sm:text-lg text-[#1A2C30]/80">
              Banao! &amp; Co. is a tech team for websites, apps, AI and
              automation.
            </p>
          </div>

          {/* Outlined Request Bar */}
          <div className="rounded-2xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] px-5 py-4 shadow-[6px_6px_0px_#35C1C2]">
            <p className="font-mono text-sm sm:text-base font-bold">
              My business needs a{" "}
              {selected ? (
                <span className="border-b-2 border-[#B5185F] text-[#B5185F]">
                  {selected.label}
                </span>
              ) : (
                <TypewriterBlank reducedMotion={reducedMotion} />
              )}
            </p>
          </div>

          {/* 6 Clickable Chips */}
          <div className="flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:overflow-visible">
            {BUILD_REQUESTS.map((item) => {
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => startBuild(item)}
                  className={`shrink-0 rounded-full border-[2px] border-[#1A2C30] px-3.5 py-1.5 font-mono text-xs font-bold transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#D0E86E] text-[#1A2C30]"
                      : "bg-[#FEFFE0] text-[#1A2C30] hover:bg-[#35C1C2]/30"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Cherry "Banao! →" Button + Smaller Existing CTAs */}
          <div className="space-y-4 pt-1">
            <button
              type="button"
              onClick={() => startBuild(activeItem)}
              className="inline-flex items-center gap-2 rounded-full border-[2.5px] border-[#1A2C30] bg-[#B5185F] px-7 py-3 font-display text-base font-extrabold text-[#FEFFE0] shadow-[5px_5px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 active:scale-95 cursor-pointer"
            >
              Banao! →
            </button>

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
        </div>

        {/* Right Side: Large Outlined Build Window */}
        <div className="lg:col-span-6">
          <div
            aria-live="polite"
            className="rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] shadow-[6px_6px_0px_#B5185F] overflow-hidden"
          >
            {/* Title Bar */}
            <div className="flex items-center justify-between border-b-[2.5px] border-[#1A2C30] bg-[#F5F0EA] px-4 py-3">
              <div className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded-full border border-[#1A2C30] bg-[#B5185F]" />
                <span className="h-3 w-3 rounded-full border border-[#1A2C30] bg-[#D0E86E]" />
                <span className="h-3 w-3 rounded-full border border-[#1A2C30] bg-[#35C1C2]" />
              </div>
              <span className="font-mono text-xs font-bold uppercase text-[#1A2C30]">
                {selected ? selected.label : "build-window"}
              </span>
              {phase === "done" ? (
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#B5185F] hover:underline cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Build another
                </button>
              ) : (
                <span className="w-12" />
              )}
            </div>

            {/* Window Body */}
            <div className="min-h-[300px] p-6 flex flex-col justify-between">
              {phase === "idle" && (
                <div
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(26,44,48,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(26,44,48,0.06) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                  }}
                  className="flex flex-1 items-center justify-center rounded-2xl border-2 border-dashed border-[#1A2C30]/25 p-6"
                >
                  <p className="font-mono text-sm text-[#1A2C30]/70">
                    waiting for your request...
                    <span className="ml-1 inline-block h-4 w-2 bg-[#B5185F] animate-pulse align-middle" />
                  </p>
                </div>
              )}

              {phase === "building" && (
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
                {phase === "done" && selected && (
                  <motion.div
                    key={selected.id}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="flex flex-1 flex-col justify-between space-y-5"
                  >
                    <BuildResultView
                      id={selected.id}
                      reducedMotion={reducedMotion}
                    />

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1A2C30]/15 pt-4">
                      <span className="rounded-full border-[2px] border-[#1A2C30] bg-[#D0E86E] px-3 py-1 font-mono text-[11px] font-bold">
                        Built with: {selected.service}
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
