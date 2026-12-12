"use client";

import React from "react";
import { motion } from "motion/react";
import { RequestId } from "@/content/buildRequests";

function springPop(delay: number, reduced: boolean) {
  if (reduced) return {};
  return {
    initial: { opacity: 0, scale: 0.85, y: 10 },
    animate: { opacity: 1, scale: 1, y: 0 },
    transition: { type: "spring" as const, stiffness: 340, damping: 20, delay },
  };
}

export function BuildResultView({
  id,
  reducedMotion,
}: {
  id: RequestId;
  reducedMotion: boolean;
}) {
  switch (id) {
    case "customer-portal":
      return (
        <div className="space-y-3">
          <motion.div
            {...springPop(0, reducedMotion)}
            className="flex items-center justify-between rounded-xl border-[2px] border-[#1A2C30] bg-[#35C1C2] px-3.5 py-2"
          >
            <span className="font-display text-sm font-extrabold">Client Portal</span>
            <span className="rounded-full bg-[#D0E86E] px-2 py-0.5 font-mono text-[10px] font-bold">
              Demo data
            </span>
          </motion.div>
          <div className="grid grid-cols-2 gap-2.5">
            <motion.div
              {...springPop(0.08, reducedMotion)}
              className="rounded-xl border-[2px] border-[#1A2C30] bg-[#F5F0EA] p-3 font-mono text-xs"
            >
              <span className="block text-[10px] opacity-65">Open Tickets</span>
              <span className="font-display text-xl font-extrabold">04</span>
            </motion.div>
            <motion.div
              {...springPop(0.16, reducedMotion)}
              className="rounded-xl border-[2px] border-[#1A2C30] bg-[#D0E86E] p-3 font-mono text-xs"
            >
              <span className="block text-[10px] opacity-65">Invoices Paid</span>
              <span className="font-display text-xl font-extrabold">12</span>
            </motion.div>
          </div>
        </div>
      );

    case "ai-chatbot":
      return (
        <div className="space-y-2.5 font-sans text-xs">
          <motion.div
            {...springPop(0, reducedMotion)}
            className="ml-auto max-w-[80%] rounded-xl border-[2px] border-[#1A2C30] bg-[#F5F0EA] px-3 py-2"
          >
            Where is order #1042?
          </motion.div>
          <motion.div
            {...springPop(0.15, reducedMotion)}
            className="max-w-[85%] rounded-xl border-[2px] border-[#1A2C30] bg-[#35C1C2] px-3 py-2 font-medium"
          >
            Dispatched! ETA tomorrow 4 PM.
          </motion.div>
          <motion.span
            {...springPop(0.28, reducedMotion)}
            className="inline-block rounded-full border-[2px] border-[#1A2C30] bg-[#D0E86E] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase"
          >
            Order #1042 updated ✓ • Demo data
          </motion.span>
        </div>
      );

    case "booking-app":
      return (
        <div className="flex justify-center">
          <motion.div
            {...springPop(0, reducedMotion)}
            className="w-56 rounded-2xl border-[2.5px] border-[#1A2C30] bg-[#F5F0EA] p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between font-mono text-[10px] font-bold">
              <span>Fri, 14 Dec</span>
              <span className="text-[#B5185F]">Demo data</span>
            </div>
            <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px] font-bold">
              <div className="rounded-lg border border-[#1A2C30] bg-[#FEFFE0] py-1.5 text-center">
                10:00 AM
              </div>
              <motion.div
                {...springPop(0.16, reducedMotion)}
                className="rounded-lg border-[2px] border-[#1A2C30] bg-[#D0E86E] py-1.5 text-center"
              >
                02:30 PM ✓
              </motion.div>
            </div>
          </motion.div>
        </div>
      );

    case "sales-dashboard":
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <motion.div {...springPop(0, reducedMotion)}>
              <span className="block font-mono text-[10px] uppercase opacity-65">
                Monthly Revenue (Demo data)
              </span>
              <span className="font-display text-2xl font-extrabold">₹4.8L</span>
            </motion.div>
            <span className="rounded-full border border-[#1A2C30] bg-[#D0E86E] px-2.5 py-0.5 font-mono text-[10px] font-bold">
              +24%
            </span>
          </div>
          <div className="flex h-20 items-end gap-2 rounded-xl border-[2px] border-[#1A2C30] bg-[#F5F0EA] p-2.5">
            {[40, 58, 52, 78, 100].map((pct, i) => (
              <motion.div
                key={i}
                initial={reducedMotion ? { height: `${pct}%` } : { height: "10%" }}
                animate={{ height: `${pct}%` }}
                transition={{ type: "spring", stiffness: 260, damping: 18, delay: i * 0.06 }}
                className={`flex-1 rounded-t border border-[#1A2C30] ${
                  i === 4 ? "bg-[#B5185F]" : i % 2 === 0 ? "bg-[#35C1C2]" : "bg-[#D0E86E]"
                }`}
              />
            ))}
          </div>
        </div>
      );

    case "erp-connection":
      return (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 font-mono text-xs font-bold">
            <motion.div
              {...springPop(0, reducedMotion)}
              className="rounded-xl border-[2px] border-[#1A2C30] bg-[#35C1C2] px-3 py-2"
            >
              Inventory
            </motion.div>
            <div className="h-[2.5px] flex-1 bg-[#B5185F]" />
            <motion.div
              {...springPop(0.1, reducedMotion)}
              className="rounded-xl border-[2px] border-[#1A2C30] bg-[#B5185F] px-3 py-2 text-[#FEFFE0]"
            >
              ERP Hub
            </motion.div>
            <div className="h-[2.5px] flex-1 bg-[#B5185F]" />
            <motion.div
              {...springPop(0.2, reducedMotion)}
              className="rounded-xl border-[2px] border-[#1A2C30] bg-[#D0E86E] px-3 py-2"
            >
              Finance ✓
            </motion.div>
          </div>
          <p className="font-mono text-[10px] text-[#1A2C30]/70">
            Sales order → Inventory -1 → Invoice synced (Demo data)
          </p>
        </div>
      );

    case "company-website":
      return (
        <div className="space-y-2.5">
          <motion.div
            {...springPop(0, reducedMotion)}
            className="rounded-xl border-[2px] border-[#1A2C30] bg-[#B5185F] p-3 text-[#FEFFE0]"
          >
            <span className="font-display text-sm font-extrabold block">
              Your Brand. Fast &amp; Clear.
            </span>
          </motion.div>
          <div className="grid grid-cols-3 gap-2">
            {["About", "Services", "Contact"].map((nav, i) => (
              <motion.div
                key={nav}
                {...springPop(0.08 + i * 0.06, reducedMotion)}
                className="rounded-lg border-[2px] border-[#1A2C30] bg-[#F5F0EA] py-2 text-center font-mono text-[10px] font-bold"
              >
                {nav}
              </motion.div>
            ))}
          </div>
        </div>
      );
  }
}
