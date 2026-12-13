"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ServiceAnimation, ServiceAnimName } from "@/components/ServiceAnimation";

export interface ServiceItem {
  id: string;
  animName: ServiceAnimName;
  number: string;
  title: string;
  tagline: string;
  description: string;
  applications: string[];
  bg: string;
  textColor: string;
  accentBg: string;
  accentText: string;
}

const SERVICES: ServiceItem[] = [
  {
    id: "web-dev",
    animName: "web",
    number: "01",
    title: "WEB DEVELOPMENT",
    tagline: "Fast, custom, zero-bloat.",
    description:
      "We build websites, web applications, e-commerce platforms and portals around the way your business works.",
    applications: ["Distribution", "D2C Brands", "Operations"],
    bg: "bg-[#35C1C2]",
    textColor: "text-[#1A2C30]",
    accentBg: "bg-[#1A2C30]",
    accentText: "text-[#FEFFE0]",
  },
  {
    id: "app-dev",
    animName: "app",
    number: "02",
    title: "APP DEVELOPMENT",
    tagline: "Pocket-sized powerhouses.",
    description:
      "Mobile applications for your customers and your team, built around your processes.",
    applications: ["Logistics", "Retail & D2C", "Sales Teams"],
    bg: "bg-[#FEFFE0]",
    textColor: "text-[#1A2C30]",
    accentBg: "bg-[#B5185F]",
    accentText: "text-[#FEFFE0]",
  },
  {
    id: "ai-automation",
    animName: "ai",
    number: "03",
    title: "AI & AUTOMATION",
    tagline: "Leave repetitive work to systems.",
    description:
      "AI and automation that take repetitive work off your team's plate.",
    applications: ["Sales", "Customer Support", "Back Office"],
    bg: "bg-[#D0E86E]",
    textColor: "text-[#1A2C30]",
    accentBg: "bg-[#B5185F]",
    accentText: "text-[#FEFFE0]",
  },
  {
    id: "data-analytics",
    animName: "data",
    number: "04",
    title: "DATA & ANALYTICS",
    tagline: "Numbers that actually talk.",
    description:
      "Clear, live views of your numbers, so every team can understand what's happening and act on it.",
    applications: ["Retail & Distribution", "Manufacturing", "Leadership"],
    bg: "bg-[#F3ECE1]",
    textColor: "text-[#1A2C30]",
    accentBg: "bg-[#35C1C2]",
    accentText: "text-[#1A2C30]",
  },
  {
    id: "integrations",
    animName: "integrations",
    number: "05",
    title: "INTEGRATIONS & CONSULTING",
    tagline: "Everything connected as one.",
    description:
      "Your tools connected as one system, plus honest advice on what to build, buy or keep.",
    applications: ["E-commerce", "Service Businesses", "Consulting"],
    bg: "bg-[#1A2C30]",
    textColor: "text-[#FEFFE0]",
    accentBg: "bg-[#35C1C2]",
    accentText: "text-[#1A2C30]",
  },
];

export function FlexCarousel() {
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const mobileCardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Auto-slide-down the service card currently in view on mobile
  useEffect(() => {
    if (window.innerWidth >= 1024) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.idx);
            if (!Number.isNaN(idx)) setActiveIndex(idx);
          }
        });
      },
      { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 }
    );

    mobileCardRefs.current.forEach((el) => {
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  return (
    <div className="w-full">
      {/* Desktop Horizontal Flex Carousel */}
      <div className="hidden lg:flex h-[520px] w-full gap-3">
        {SERVICES.map((service, idx) => {
          const isActive = activeIndex === idx;
          return (
            <motion.div
              key={service.id}
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() => setActiveIndex(idx)}
              animate={{ flex: isActive ? 3.8 : 1 }}
              whileHover={{ y: -8, scale: 1.015 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={`relative flex min-w-0 flex-col justify-between overflow-hidden rounded-3xl border-[2.5px] border-[#1A2C30] p-5 xl:p-7 cursor-pointer shadow-[6px_6px_0px_#1A2C30] hover:shadow-[8px_8px_0px_#D0E86E] transition-shadow ${service.bg} ${service.textColor}`}
            >
              {/* Top row: oversized number + arrow (only when active) */}
              <div className="flex items-start justify-between">
                <span className="font-display text-4xl xl:text-5xl font-extrabold tracking-tighter opacity-90">
                  {service.number}
                </span>
                {isActive && (
                  <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ rotate: 45, scale: 1.05, opacity: 1 }}
                    transition={{ duration: 0.25 }}
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${service.accentBg} ${service.accentText}`}
                  >
                    <ArrowUpRight className="h-5 w-5" />
                  </motion.div>
                )}
              </div>

              {/* Collapsed vertical title when inactive */}
              {!isActive && (
                <div className="my-auto flex items-center justify-center">
                  <span className="font-display text-xl font-bold tracking-wider uppercase [writing-mode:vertical-rl] rotate-180 opacity-90">
                    {service.title}
                  </span>
                </div>
              )}

              {/* Expanded content */}
              <AnimatePresence mode="wait">
                {isActive && (
                  <motion.div
                    key={service.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.3, delay: 0.08 }}
                    className="mt-auto space-y-5"
                  >
                    <div>
                      <p className="font-mono text-xs uppercase tracking-widest opacity-80 mb-2">
                        {service.tagline}
                      </p>
                      <h3 className="font-display text-2xl xl:text-[1.75rem] font-extrabold leading-tight tracking-tight break-words">
                        {service.title}
                      </h3>
                    </div>

                    <p className="max-w-md text-base xl:text-lg leading-relaxed opacity-95">
                      {service.description}
                    </p>
                    <ServiceAnimation name={service.animName} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Mobile & Tablet: Scroll-Triggered Side-to-Side Pop + Click to Slide Down Info */}
      <div className="flex flex-col gap-4 lg:hidden">
        {SERVICES.map((service, idx) => {
          const isActive = activeIndex === idx;
          return (
            <motion.div
              key={service.id}
              ref={(el) => {
                mobileCardRefs.current[idx] = el;
              }}
              data-idx={idx}
              onClick={() => setActiveIndex(isActive ? -1 : idx)}
              initial={{
                opacity: 0,
                scale: 0.92,
                x: idx % 2 === 0 ? -18 : 18,
                rotate: idx % 2 === 0 ? -2 : 2,
              }}
              whileInView={{ opacity: 1, scale: 1, x: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ type: "spring", stiffness: 300, damping: 18 }}
              className={`rounded-2xl border-[2.5px] border-[#1A2C30] p-5 shadow-[5px_5px_0px_#1A2C30] cursor-pointer ${service.bg} ${service.textColor}`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="shrink-0 font-display text-2xl sm:text-3xl font-extrabold">
                    {service.number}
                  </span>
                  <h3 className="min-w-0 font-display text-base sm:text-xl font-bold leading-tight">
                    {service.title}
                  </h3>
                </div>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${service.accentBg} ${service.accentText} transition-transform duration-300 ${
                    isActive ? "rotate-45" : ""
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <AnimatePresence initial={false}>
                {isActive && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="pt-4 space-y-3">
                      <p className="font-mono text-xs uppercase tracking-wider opacity-80">
                        {service.tagline}
                      </p>
                      <p className="text-sm sm:text-base leading-relaxed opacity-95">
                        {service.description}
                      </p>
                      <ServiceAnimation name={service.animName} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
