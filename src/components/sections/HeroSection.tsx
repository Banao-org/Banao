"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowDownRight, Sparkles, RotateCcw } from "lucide-react";
import { MagneticButton } from "@/components/reactbits/MagneticButton";

const CYCLING_WORDS = [
  "website",
  "app",
  "AI agent",
  "ERP",
  "automation",
  "dashboard",
  "brand",
];

const INDIAN_SCRIPTS = [
  "बनाओ",
  "બનાવો",
  "বানাও",
  "బనావో",
  "ಬನಾವೋ",
  "ബനാവോ",
  "ବନାଓ",
  "ਬਣਾਓ",
];

interface MessItem {
  id: string;
  label: string;
  bg: string;
  text: string;
  w: number;
  h: number;
  mobileX: number;
  mobileY: number;
  mobileRot: number;
}

const MESS_ITEMS: MessItem[] = [
  { id: "m1", label: "14 spreadsheets", bg: "bg-[#B5185F]", text: "text-[#FEFFE0]", w: 155, h: 46, mobileX: -12, mobileY: 18, mobileRot: -8 },
  { id: "m2", label: "Excel_final_FINAL_v3.xlsx", bg: "bg-[#FEFFE0]", text: "text-[#1A2C30]", w: 205, h: 46, mobileX: 16, mobileY: 64, mobileRot: 5 },
  { id: "m3", label: "Payment kab aayega?", bg: "bg-[#D0E86E]", text: "text-[#1A2C30]", w: 185, h: 48, mobileX: -8, mobileY: 118, mobileRot: -4 },
  { id: "m4", label: "Call vendor!!", bg: "bg-[#35C1C2]", text: "text-[#1A2C30]", w: 135, h: 44, mobileX: 28, mobileY: 168, mobileRot: 9 },
  { id: "m5", label: "Re: Re: Re: Invoice", bg: "bg-[#FEFFE0]", text: "text-[#1A2C30]", w: 175, h: 46, mobileX: -18, mobileY: 215, mobileRot: -6 },
  { id: "m6", label: "3 missed calls", bg: "bg-[#B5185F]", text: "text-[#FEFFE0]", w: 145, h: 44, mobileX: 20, mobileY: 262, mobileRot: 7 },
  { id: "m7", label: "Messy bill ₹42,800", bg: "bg-[#35C1C2]", text: "text-[#1A2C30]", w: 175, h: 46, mobileX: -6, mobileY: 308, mobileRot: -5 },
  { id: "m8", label: "Who updated this??", bg: "bg-[#D0E86E]", text: "text-[#1A2C30]", w: 175, h: 46, mobileX: 12, mobileY: 354, mobileRot: 4 },
];

const ORDER_CARDS = [
  { num: "01", title: "1 Unified System", bg: "bg-[#35C1C2]", text: "text-[#1A2C30]" },
  { num: "02", title: "Automated Workflows", bg: "bg-[#D0E86E]", text: "text-[#1A2C30]" },
  { num: "03", title: "Connected Tools", bg: "bg-[#FEFFE0]", text: "text-[#1A2C30]" },
  { num: "04", title: "Live Numbers", bg: "bg-[#B5185F]", text: "text-[#FEFFE0]" },
];

export function HeroSection() {
  const [wordIdx, setWordIdx] = useState(0);
  const [banaoText, setBanaoText] = useState("banao!");
  const [banaoLanded, setBanaoLanded] = useState(false);
  const [isOrder, setIsOrder] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isDesktopPhysics, setIsDesktopPhysics] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const hasInteractedRef = useRef(false);
  const isOrderRef = useRef(false);
  isOrderRef.current = isOrder;

  // Detect reduced motion & desktop physics eligibility
  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(rm);
    if (rm) {
      setIsOrder(true);
      setBanaoLanded(true);
      return;
    }

    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const wide = window.innerWidth >= 1024;
    setIsDesktopPhysics(!isTouch && wide);
  }, []);

  // Part A: Indian scripts flip on first load, then land on "banao!"
  useEffect(() => {
    if (reducedMotion) return;
    let step = 0;
    const interval = setInterval(() => {
      if (step < INDIAN_SCRIPTS.length) {
        setBanaoText(INDIAN_SCRIPTS[step]);
        step++;
      } else {
        setBanaoText("banao!");
        setBanaoLanded(true);
        clearInterval(interval);
      }
    }, 150);

    return () => clearInterval(interval);
  }, [reducedMotion]);

  // Part A: Cycle [WORD] every ~1.6s
  useEffect(() => {
    if (reducedMotion) return;
    const interval = setInterval(() => {
      setWordIdx((prev) => (prev + 1) % CYCLING_WORDS.length);
    }, 1600);
    return () => clearInterval(interval);
  }, [reducedMotion]);

  // Trigger Order state helper
  const triggerOrder = useCallback(() => {
    setIsOrder(true);
  }, []);

  // Auto-trigger Order after 4s of no interaction, or on scroll
  useEffect(() => {
    if (reducedMotion || isOrder) return;

    const timer = setTimeout(() => {
      if (!hasInteractedRef.current && !isOrderRef.current) {
        triggerOrder();
      }
    }, 4000);

    const onScroll = () => {
      if (window.scrollY > 40 && !isOrderRef.current) {
        triggerOrder();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [reducedMotion, isOrder, triggerOrder]);

  // Part B: Lazy-load Matter.js on desktop when in Chaos state
  useEffect(() => {
    if (!isDesktopPhysics || isOrder || reducedMotion) return;
    const stage = stageRef.current;
    if (!stage) return;

    let animId = 0;
    let isVisible = true;
    let cleanupMatter: (() => void) | null = null;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);

    let cancelled = false;

    import("matter-js").then((Matter) => {
      if (cancelled || !stageRef.current) return;

      const width = stage.clientWidth;
      const height = stage.clientHeight;

      const engine = Matter.Engine.create({
        gravity: { x: 0, y: 1.15, scale: 0.001 },
      });

      // Walls: floor, left, right
      const wallOpts = { isStatic: true, restitution: 0.4, friction: 0.6 };
      const floor = Matter.Bodies.rectangle(width / 2, height + 25, width + 100, 50, wallOpts);
      const leftWall = Matter.Bodies.rectangle(-25, height / 2, 50, height * 2, wallOpts);
      const rightWall = Matter.Bodies.rectangle(width + 25, height / 2, 50, height * 2, wallOpts);

      const bodies = MESS_ITEMS.map((item, i) => {
        const x = 60 + ((i * 73) % Math.max(120, width - 140));
        const y = -50 - i * 55;
        return Matter.Bodies.rectangle(x, y, item.w, item.h, {
          restitution: 0.45,
          friction: 0.4,
          frictionAir: 0.015,
          angle: ((i % 2 === 0 ? -1 : 1) * ((i + 1) * 0.08)),
        });
      });

      const mouse = Matter.Mouse.create(stage);
      const mouseConstraint = Matter.MouseConstraint.create(engine, {
        mouse,
        constraint: { stiffness: 0.2, render: { visible: false } },
      });

      Matter.Events.on(mouseConstraint, "startdrag", () => {
        hasInteractedRef.current = true;
      });

      Matter.World.add(engine.world, [floor, leftWall, rightWall, ...bodies, mouseConstraint]);

      const loop = () => {
        if (cancelled) return;
        if (isVisible && !document.hidden) {
          Matter.Engine.update(engine, 1000 / 60);
          bodies.forEach((body, idx) => {
            const el = itemRefs.current[idx];
            if (!el) return;
            const item = MESS_ITEMS[idx];
            const tx = body.position.x - item.w / 2;
            const ty = body.position.y - item.h / 2;
            el.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${body.angle}rad)`;
          });
        }
        animId = requestAnimationFrame(loop);
      };

      animId = requestAnimationFrame(loop);

      cleanupMatter = () => {
        cancelAnimationFrame(animId);
        Matter.World.clear(engine.world, false);
        Matter.Engine.clear(engine);
      };
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      if (cleanupMatter) cleanupMatter();
    };
  }, [isDesktopPhysics, isOrder, reducedMotion]);

  const currentWord = CYCLING_WORDS[wordIdx];
  const tiltAngle = wordIdx % 2 === 0 ? -3.5 : 3.5;

  return (
    <section
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-[#F5F0EA] pt-28 pb-14 px-4 sm:px-6 lg:px-10"
    >
      <div className="mx-auto grid w-full max-w-7xl items-center gap-10 lg:grid-cols-12">
        {/* PART A: Left Column — Live "Banao" Headline */}
        <div className="lg:col-span-6">
          {/* Screen-reader static headline */}
          <h1 className="sr-only">
            Let&apos;s build your website, app, AI agent, ERP or automation.
          </h1>

          {/* Visual animated headline */}
          <div
            aria-hidden="true"
            className="font-[family-name:var(--font-baloo)] text-5xl sm:text-6xl xl:text-[4.5rem] font-extrabold leading-[1.06] tracking-tight text-[#1A2C30] select-text"
          >
            {reducedMotion ? (
              <span>Let&apos;s build it. Banao!</span>
            ) : (
              <>
                <span className="block">Let&apos;s</span>

                {/* Fixed-height / smooth-width container for cycling word */}
                <span className="relative my-1 inline-flex min-h-[1.2em] min-w-[6.5ch] items-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentWord}
                      initial={{ scale: 0, rotate: tiltAngle, opacity: 0 }}
                      animate={{
                        scale: 1,
                        rotate: 0,
                        opacity: 1,
                        transition: {
                          type: "spring",
                          stiffness: 380,
                          damping: 14,
                          mass: 0.9,
                        },
                      }}
                      exit={{
                        scale: 0.75,
                        opacity: 0,
                        transition: { duration: 0.1 },
                      }}
                      className="relative inline-block origin-bottom px-3 py-0.5 text-[#B5185F]"
                    >
                      {/* Soft Lime Cream highlight blob */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 -z-10 -rotate-1 rounded-2xl bg-[#D0E86E]"
                      />
                      {currentWord}
                    </motion.span>
                  </AnimatePresence>
                </span>

                {/* Script-flipping "banao!" */}
                <motion.span
                  key={banaoLanded ? "landed" : banaoText}
                  initial={banaoLanded ? { scale: 0.85, rotate: -3 } : { scale: 0.95 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 16 }}
                  className="block text-[#1A2C30]"
                >
                  {banaoText}
                </motion.span>
              </>
            )}
          </div>

          <p className="mt-6 max-w-lg text-base sm:text-lg leading-relaxed text-[#1A2C30]/80">
            We build websites, apps, AI and automation that make your business
            simple.{" "}
            <span className="font-semibold text-[#1A2C30]">
              You focus on growing.
            </span>
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton href="#contact" variant="primary">
              LET&apos;S BUILD SOMETHING
              <ArrowDownRight className="h-5 w-5" />
            </MagneticButton>
            <MagneticButton href="#services" variant="secondary">
              EXPLORE SERVICES
            </MagneticButton>
          </div>
        </div>

        {/* PART B: Right Column — Chaos-to-Order Stage */}
        <div className="lg:col-span-6">
          <div className="relative flex flex-col">
            {/* Stage Container */}
            <div
              ref={stageRef}
              className="relative h-[430px] sm:h-[470px] lg:h-[510px] w-full overflow-hidden rounded-[2rem] border-2 border-[#1A2C30] bg-[#FEFFE0] shadow-[10px_10px_0px_#35C1C2]"
            >
              {/* Top-right control button */}
              <div className="absolute top-4 right-4 z-30">
                <button
                  type="button"
                  onClick={() => {
                    hasInteractedRef.current = true;
                    setIsOrder((prev) => !prev);
                  }}
                  className={`flex items-center gap-2 rounded-full border-2 border-[#1A2C30] px-4 py-2 font-mono text-xs font-bold uppercase shadow-[3px_3px_0px_#1A2C30] transition-transform active:translate-y-0.5 cursor-pointer ${
                    isOrder
                      ? "bg-[#D0E86E] text-[#1A2C30]"
                      : "bg-[#B5185F] text-[#FEFFE0]"
                  }`}
                >
                  {isOrder ? (
                    <>
                      <RotateCcw className="h-3.5 w-3.5" />
                      Make it messy again
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-3.5 w-3.5" />
                      Banao! ✨
                    </>
                  )}
                </button>
              </div>

              {/* CHAOS STATE */}
              {!isOrder && (
                <div className="relative h-full w-full select-none">
                  {MESS_ITEMS.map((item, idx) => (
                    <div
                      key={item.id}
                      data-grab={isDesktopPhysics ? "true" : undefined}
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      style={
                        !isDesktopPhysics
                          ? {
                              transform: `translate3d(${item.mobileX + 24}px, ${item.mobileY}px, 0) rotate(${item.mobileRot}deg)`,
                            }
                          : undefined
                      }
                      className={`absolute top-0 left-0 flex items-center justify-center rounded-2xl border-2 border-[#1A2C30] px-4 py-2.5 font-display text-xs sm:text-sm font-bold shadow-[3px_3px_0px_#1A2C30] ${
                        isDesktopPhysics ? "cursor-grab active:cursor-grabbing" : ""
                      } ${item.bg} ${item.text}`}
                    >
                      {item.label}
                    </div>
                  ))}
                </div>
              )}

              {/* ORDER STATE — Clean Dashboard */}
              {isOrder && (
                <div className="flex h-full w-full flex-col justify-between p-5 sm:p-7 pt-16">
                  {/* Status Bar */}
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#1A2C30]/20 bg-[#F5F0EA] px-3 py-1">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#35C1C2] animate-pulse" />
                      <span className="font-mono text-[11px] font-bold uppercase text-[#1A2C30]">
                        All synced
                      </span>
                    </div>
                    <span className="font-mono text-[11px] uppercase text-[#1A2C30]/60">
                      Banao! OS
                    </span>
                  </div>

                  {/* 4 Tidy Cards */}
                  <div className="grid grid-cols-2 gap-3 my-auto py-3">
                    {ORDER_CARDS.map((card, idx) => (
                      <motion.div
                        key={card.num}
                        initial={
                          reducedMotion
                            ? false
                            : { scale: 0.75, opacity: 0, y: 24, rotate: idx % 2 === 0 ? -4 : 4 }
                        }
                        animate={{ scale: 1, opacity: 1, y: 0, rotate: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 340,
                          damping: 18,
                          delay: reducedMotion ? 0 : idx * 0.04,
                        }}
                        className={`rounded-2xl border-2 border-[#1A2C30] p-3.5 sm:p-4 ${card.bg} ${card.text}`}
                      >
                        <span className="block font-mono text-[10px] font-bold opacity-70 mb-1">
                          {card.num}
                        </span>
                        <span className="font-display text-sm sm:text-base font-extrabold leading-tight block">
                          {card.title}
                        </span>
                      </motion.div>
                    ))}
                  </div>

                  {/* Growing Bar Chart */}
                  <div className="rounded-2xl border-2 border-[#1A2C30] bg-[#F5F0EA] p-3.5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-[10px] font-bold uppercase text-[#1A2C30]/70">
                        Efficiency
                      </span>
                      <span className="font-mono text-[10px] font-bold text-[#B5185F]">
                        +3.4x faster
                      </span>
                    </div>
                    <div className="flex h-12 items-end gap-2">
                      {[35, 52, 48, 70, 88, 100].map((pct, i) => (
                        <motion.div
                          key={i}
                          initial={reducedMotion ? { height: `${pct}%` } : { height: "8%" }}
                          animate={{ height: `${pct}%` }}
                          transition={{
                            type: "spring",
                            stiffness: 240,
                            damping: 18,
                            delay: reducedMotion ? 0 : 0.15 + i * 0.04,
                          }}
                          className={`flex-1 rounded-t-md border border-[#1A2C30] ${
                            i === 5
                              ? "bg-[#B5185F]"
                              : i % 2 === 0
                              ? "bg-[#35C1C2]"
                              : "bg-[#D0E86E]"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Caption under the stage */}
            <p className="mt-3 text-center font-mono text-xs text-[#1A2C30]/75">
              {isOrder
                ? "This is how it runs with Banao!"
                : "This is how most businesses run."}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
