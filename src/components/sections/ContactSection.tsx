"use client";

import React from "react";
import { motion } from "motion/react";
import { Mail, Phone, ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/reactbits/MagneticButton";
import { TextScatter } from "@/components/reactbits/TextScatter";

export function ContactSection() {
  return (
    <section
      id="contact"
      className="relative overflow-hidden bg-[#F3ECE1] pt-24 pb-14 px-4 sm:px-6 lg:px-10 text-[#1A2C30]"
    >
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="relative">
          {/* Separate Cherry Rose offset shadow block (no box-shadow repaint) */}
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[2.5rem] bg-[#B5185F]"
          />
          {/* Animated background plate */}
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="relative rounded-[2.5rem] border-2 border-[#1A2C30] bg-[#F3ECE1] p-6 sm:p-14 lg:p-20 text-[#1A2C30]"
          >
          <span className="inline-block rounded-full bg-[#D0E86E] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#1A2C30] mb-6">
            06 / Final CTA
          </span>

          <h2 className="font-display text-[2rem] sm:text-5xl md:text-6xl font-extrabold leading-[0.98] tracking-tight max-w-4xl">
            <TextScatter text="Got a problem?" />{" "}
            <span className="text-[#35C1C2]">
              Let&apos;s build the solution.
            </span>
          </h2>

          <p className="mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-[#1A2C30]/80">
            Tell us how your business works today. Let&apos;s figure out how
            technology can make it better.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <MagneticButton
              href="mailto:banaoandco@gmail.com?subject=Let's%20Build%20Something%20Together"
              variant="primary"
            >
              LET&apos;S TALK
              <ArrowUpRight className="h-5 w-5" />
            </MagneticButton>
          </div>

          {/* Direct Contact Details from Brochure */}
          <div className="mt-12 sm:mt-14 grid gap-4 sm:gap-6 border-t border-[#1A2C30]/15 pt-8 sm:pt-10 md:grid-cols-2 lg:grid-cols-3">
            <a
              href="mailto:banaoandco@gmail.com"
              className="group flex items-center gap-4 rounded-2xl border-2 border-[#1A2C30] bg-[#35C1C2] p-5 text-[#1A2C30] transition-transform hover:-translate-y-1"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1A2C30] text-[#D0E86E]">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="block font-mono text-[11px] uppercase tracking-widest text-[#1A2C30]/75">
                  Email Us
                </span>
                <span className="block font-sans text-sm sm:text-base font-bold text-[#1A2C30] whitespace-nowrap">
                  banaoandco@gmail.com
                </span>
              </div>
            </a>

            <a
              href="tel:+919023764663"
              className="group flex items-center gap-4 rounded-2xl border-2 border-[#1A2C30] bg-[#D0E86E] p-5 text-[#1A2C30] transition-transform hover:-translate-y-1"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#1A2C30] text-[#35C1C2]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-mono text-[11px] uppercase tracking-widest text-[#1A2C30]/75">
                  Nandini
                </span>
                <span className="block font-sans text-sm sm:text-base font-bold text-[#1A2C30]">
                  +91 90237 64663
                </span>
              </div>
            </a>

            <a
              href="tel:+918200080408"
              className="group flex items-center gap-4 rounded-2xl border-2 border-[#1A2C30] bg-[#B5185F] p-5 text-[#FEFFE0] transition-transform hover:-translate-y-1"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FEFFE0] text-[#B5185F]">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-mono text-[11px] uppercase tracking-widest text-[#FEFFE0]/80">
                  Srishti
                </span>
                <span className="block font-sans text-sm sm:text-base font-bold text-[#FEFFE0]">
                  +91 82000 80408
                </span>
              </div>
            </a>
          </div>
          </motion.div>
        </div>

        {/* Footer */}
        <footer className="mt-12 flex flex-col items-center justify-center gap-4 border-t border-[#FAF6F0]/10 pt-8 text-center">
          <div className="flex items-center">
            <img
              src="/logo.png"
              alt="Banao! & Co."
              className="h-24 sm:h-28 w-auto object-contain"
            />
          </div>
          <p className="font-mono text-xs text-[#F5EFE6]/60">
            Technology that makes your business better. • © 2026 Banao! &amp; Co.
          </p>
        </footer>
      </div>
    </section>
  );
}
