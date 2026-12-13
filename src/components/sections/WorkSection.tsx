"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, ArrowUpRight } from "lucide-react";
import { WORK_PROJECTS, WorkProject } from "@/content/work";

export function WorkSection() {
  const [activeProject, setActiveProject] = useState<WorkProject | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section
      id="work"
      className="relative bg-[#F5F0EA] py-24 sm:py-32 px-4 sm:px-6 lg:px-10 text-[#1A2C30]"
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-12">
          <span className="inline-block rounded-full border-[2px] border-[#1A2C30] bg-[#D0E86E] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#1A2C30] mb-4">
            Selected Work
          </span>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold leading-none tracking-tight">
            Built to <span className="text-[#B5185F]">Actually Work.</span>
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WORK_PROJECTS.map((proj, idx) => (
            <motion.article
              key={proj.id}
              onClick={() => setActiveProject(proj)}
              initial={{
                opacity: 0,
                scale: 0.9,
                y: 24,
                x: idx % 2 === 0 ? -18 : 18,
                rotate: idx % 2 === 0 ? -2.5 : 2.5,
              }}
              whileInView={{ opacity: 1, scale: 1, y: 0, x: 0, rotate: 0 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ type: "spring", stiffness: 320, damping: 16 }}
              whileHover={{
                scale: 1.04,
                y: -12,
                rotate: -2,
                transition: { type: "spring", stiffness: 360, damping: 16 },
              }}
              className="flex flex-col justify-between rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] p-6 shadow-[6px_6px_0px_#35C1C2] hover:z-10 hover:shadow-[10px_10px_0px_#B5185F] transition-shadow cursor-pointer"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="rounded-full border border-[#1A2C30] bg-[#D0E86E] px-3 py-0.5 font-mono text-[11px] font-bold uppercase">
                    {proj.tag}
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-[#B5185F]" />
                </div>

                <h3 className="font-display text-xl font-extrabold mb-3">
                  {proj.name}
                </h3>

                <p className="text-sm text-[#1A2C30]/80 mb-2">
                  <strong className="text-[#1A2C30]">Problem:</strong> {proj.problem}
                </p>
                <p className="text-sm text-[#1A2C30]/80">
                  <strong className="text-[#1A2C30]">Built:</strong> {proj.built}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5 pt-4 border-t border-[#1A2C30]/15">
                {proj.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded border border-[#1A2C30]/30 bg-[#F5F0EA] px-2.5 py-0.5 font-mono text-[11px] font-bold"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Accessible Project Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2C30]/75 p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label={activeProject.name}
              className="w-full max-w-lg rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] p-6 sm:p-8 shadow-[8px_8px_0px_#35C1C2]"
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <span className="rounded-full border border-[#1A2C30] bg-[#D0E86E] px-3 py-0.5 font-mono text-[11px] font-bold uppercase">
                    {activeProject.tag}
                  </span>
                  <h3 className="mt-2 font-display text-2xl font-extrabold">
                    {activeProject.name}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Close modal"
                  onClick={() => setActiveProject(null)}
                  className="rounded-full border-[2px] border-[#1A2C30] bg-[#F5F0EA] p-2 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-sm text-[#1A2C30]/85 mb-2">
                <strong>Problem:</strong> {activeProject.problem}
              </p>
              <p className="text-sm text-[#1A2C30]/85 mb-5">
                <strong>Built:</strong> {activeProject.built}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-6">
                {activeProject.stack.map((t) => (
                  <span
                    key={t}
                    className="rounded border border-[#1A2C30]/30 bg-[#F5F0EA] px-2.5 py-0.5 font-mono text-xs font-bold"
                  >
                    {t}
                  </span>
                ))}
              </div>

              <a
                href="#contact"
                onClick={() => setActiveProject(null)}
                className="inline-flex items-center gap-2 rounded-full border-[2px] border-[#1A2C30] bg-[#B5185F] px-5 py-2.5 font-display text-sm font-bold text-[#FEFFE0]"
              >
                Build something similar →
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
