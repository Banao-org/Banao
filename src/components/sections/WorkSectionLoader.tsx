import React from "react";
import { connection } from "next/server";
import { WorkSection } from "@/components/sections/WorkSection";
import { isPortfolioAdminAuthenticated } from "@/lib/portfolio-auth";
import { listPortfolioProjects } from "@/lib/portfolio-store";

export async function WorkSectionLoader() {
  await connection();
  const [projects, isAdmin] = await Promise.all([
    listPortfolioProjects(),
    isPortfolioAdminAuthenticated(),
  ]);

  return (
    <WorkSection initialProjects={projects} initialIsAdmin={isAdmin} />
  );
}

export function WorkSectionFallback() {
  return (
    <div className="mx-auto max-w-7xl" aria-busy="true">
      <div className="mb-10">
        <span className="inline-block rounded-full border-[2px] border-[#1A2C30] bg-[#D0E86E] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#1A2C30] mb-4">
          Selected Work
        </span>
        <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold leading-none tracking-tight">
          Built to <span className="text-[#B5185F]">Actually Work.</span>
        </h2>
      </div>

      <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-[340px] sm:h-[360px] rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] shadow-[0_8px_24px_rgba(26,44,48,0.09)] animate-pulse"
          />
        ))}
      </div>
    </div>
  );
}
