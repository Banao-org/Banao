"use client";

import React, { useMemo, useState } from "react";
import { Lock, LockOpen, Plus } from "lucide-react";
import { PortfolioBrowserCard } from "@/components/portfolio/PortfolioBrowserCard";
import {
  PortfolioAuthDialog,
  PortfolioDeleteDialog,
  PortfolioFormDialog,
} from "@/components/portfolio/PortfolioModals";
import type { PortfolioProject } from "@/lib/portfolio-types";

interface WorkSectionProps {
  initialProjects?: PortfolioProject[];
  initialIsAdmin?: boolean;
}

export function WorkSection({
  initialProjects = [],
  initialIsAdmin = false,
}: WorkSectionProps) {
  const [projects, setProjects] = useState<PortfolioProject[]>(initialProjects);
  const [isAdmin, setIsAdmin] = useState<boolean>(initialIsAdmin);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [pinnedId, setPinnedId] = useState<string | null>(null);

  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<PortfolioProject | null>(null);
  const [deletingProject, setDeletingProject] =
    useState<PortfolioProject | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");

  const categories = useMemo(() => {
    const unique = new Set<string>();
    for (const p of projects) {
      if (p.category?.trim()) unique.add(p.category.trim());
    }
    return Array.from(unique);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return projects;
    return projects.filter(
      (p) => p.category?.trim().toLowerCase() === activeCategory.toLowerCase()
    );
  }, [projects, activeCategory]);

  const handleLockManage = async () => {
    try {
      await fetch("/api/portfolio/auth", { method: "DELETE" });
    } catch {
      // Ignore network errors and still clear local admin UI state
    }
    setIsAdmin(false);
    setStatusMessage("Manage mode locked.");
  };

  const handleProjectSaved = (saved: PortfolioProject, isEdit: boolean) => {
    setProjects((prev) =>
      isEdit
        ? prev.map((p) => (p.id === saved.id ? saved : p))
        : [saved, ...prev]
    );
    if (saved.category && activeCategory !== "All") {
      setActiveCategory("All");
    }
    setStatusMessage(
      isEdit ? `Updated ${saved.name}.` : `Added ${saved.name} to portfolio.`
    );
  };

  const handleProjectDeleted = (deletedId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== deletedId));
    if (pinnedId === deletedId) setPinnedId(null);
    setStatusMessage("Project removed from portfolio.");
  };

  return (
    <div className="mx-auto max-w-7xl">
        {/* Header & Manage Controls */}
        <div className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="inline-block rounded-full border-[2px] border-[#1A2C30] bg-[#D0E86E] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-widest text-[#1A2C30] mb-4">
              Selected Work
            </span>
            <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold leading-none tracking-tight">
              Built to <span className="text-[#B5185F]">Actually Work.</span>
            </h2>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-[#1A2C30]/75">
              Real deployed websites in live interactive windows. Hover on
              desktop or tap on mobile to explore without leaving the page.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditingProject(null);
                    setFormDialogOpen(true);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border-2 border-[#1A2C30] bg-[#B5185F] px-5 py-2 font-display text-xs font-bold uppercase tracking-wider text-[#FEFFE0] shadow-[4px_4px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Add Project
                </button>
                <button
                  type="button"
                  onClick={handleLockManage}
                  className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border-2 border-[#1A2C30] bg-[#FEFFE0] px-4 py-2 font-mono text-xs font-bold uppercase text-[#1A2C30] transition-colors hover:bg-[#D0E86E] cursor-pointer"
                >
                  <LockOpen className="h-3.5 w-3.5" />
                  Lock Manage
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setAuthDialogOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-[#1A2C30]/35 bg-[#FEFFE0] px-4 py-1.5 font-mono text-xs font-bold uppercase text-[#1A2C30]/85 transition-all hover:border-[#1A2C30] hover:bg-[#D0E86E] hover:text-[#1A2C30] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                Manage
              </button>
            )}
          </div>
        </div>

        {/* Minimal Category Filter Pills (shown when categories exist) */}
        {categories.length > 0 && (
          <div
            role="group"
            aria-label="Filter portfolio by category"
            className="mb-8 flex flex-wrap gap-2"
          >
            {["All", ...categories].map((cat) => {
              const selected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full border-[2px] border-[#1A2C30] px-3.5 py-1 font-mono text-xs font-bold transition-all cursor-pointer ${
                    selected
                      ? "bg-[#1A2C30] text-[#FEFFE0] shadow-[3px_3px_0px_#35C1C2]"
                      : "bg-[#FEFFE0] text-[#1A2C30] hover:bg-[#D0E86E]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Screen-reader live announcement */}
        <p className="sr-only" aria-live="polite">
          {statusMessage}
        </p>

        {/* Live Browser-Window Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((proj) => (
              <PortfolioBrowserCard
                key={`${proj.id}-${proj.updatedAt}`}
                project={proj}
                isAdmin={isAdmin}
                isAnyPinned={pinnedId !== null && pinnedId !== proj.id}
                onPinChange={setPinnedId}
                onEdit={(p) => {
                  setEditingProject(p);
                  setFormDialogOpen(true);
                }}
                onDelete={(p) => setDeletingProject(p)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border-[2.5px] border-dashed border-[#1A2C30]/35 bg-[#FEFFE0] p-10 text-center">
            <p className="font-display text-xl font-extrabold text-[#1A2C30]">
              No live projects here yet.
            </p>
            <p className="mt-1.5 text-sm text-[#1A2C30]/75">
              {isAdmin
                ? "Add a deployed website URL to generate your first live browser preview."
                : "Unlock Manage mode to add deployed website previews."}
            </p>
          </div>
        )}

        {/* Accessible Native Modals */}
      <PortfolioAuthDialog
        open={authDialogOpen}
        onClose={() => setAuthDialogOpen(false)}
        onAuthenticated={() => {
          setIsAdmin(true);
          setStatusMessage("Manage mode unlocked.");
        }}
      />

      <PortfolioFormDialog
        open={formDialogOpen}
        editingProject={editingProject}
        onClose={() => {
          setFormDialogOpen(false);
          setEditingProject(null);
        }}
        onSaved={handleProjectSaved}
      />

      <PortfolioDeleteDialog
        project={deletingProject}
        onClose={() => setDeletingProject(null)}
        onDeleted={handleProjectDeleted}
      />
    </div>
  );
}
