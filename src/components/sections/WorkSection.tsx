"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Lock, LockOpen, Plus } from "lucide-react";
import { PortfolioBrowserCard } from "@/components/portfolio/PortfolioBrowserCard";
import {
  PortfolioAuthDialog,
  PortfolioDeleteDialog,
  PortfolioFormDialog,
} from "@/components/portfolio/PortfolioModals";
import type { PortfolioProject } from "@/lib/portfolio-types";

const MANAGE_INACTIVITY_MS = 5 * 60 * 1000; // 5 minutes
const KEEPALIVE_INTERVAL_MS = 60 * 1000; // Refresh server session cookie at most once/min on activity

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
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const [authDialogOpen, setAuthDialogOpen] = useState(false);
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [editingProject, setEditingProject] =
    useState<PortfolioProject | null>(null);
  const [deletingProject, setDeletingProject] =
    useState<PortfolioProject | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [autoLockedNotice, setAutoLockedNotice] = useState(false);

  const lastActivityAtRef = useRef<number>(0);
  const lastKeepaliveAtRef = useRef<number>(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  const lockManage = useCallback(async (reason: "manual" | "auto" = "manual") => {
    if (idleTimerRef.current) {
      clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    setFormDialogOpen(false);
    setEditingProject(null);
    setDeletingProject(null);
    setIsAdmin(false);
    setAutoLockedNotice(reason === "auto");
    setStatusMessage(
      reason === "auto"
        ? "Manage mode automatically locked after 5 minutes of inactivity."
        : "Manage mode locked."
    );
    try {
      await fetch("/api/portfolio/auth", { method: "DELETE" });
    } catch {
      // Ignore network errors and still keep local admin UI locked
    }
  }, []);

  // Automatically lock Manage Mode after 5 minutes of inactivity
  useEffect(() => {
    if (!isAdmin) return;

    const now = Date.now();
    lastActivityAtRef.current = now;
    lastKeepaliveAtRef.current = now;

    const scheduleIdleLock = () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = setTimeout(() => {
        void lockManage("auto");
      }, MANAGE_INACTIVITY_MS);
    };

    const pingKeepaliveIfNeeded = (ts: number) => {
      if (ts - lastKeepaliveAtRef.current < KEEPALIVE_INTERVAL_MS) return;
      lastKeepaliveAtRef.current = ts;
      fetch("/api/portfolio/auth", {
        method: "PATCH",
        credentials: "same-origin",
      })
        .then((res) => {
          if (res.status === 401) {
            void lockManage("auto");
          }
        })
        .catch(() => {
          // Ignore transient network errors; client idle timer still enforces lock
        });
    };

    const onActivity = () => {
      const current = Date.now();
      if (current - lastActivityAtRef.current >= MANAGE_INACTIVITY_MS) {
        void lockManage("auto");
        return;
      }
      // Throttle timer resets slightly for pointermove/scroll
      if (current - lastActivityAtRef.current > 2000) {
        lastActivityAtRef.current = current;
        scheduleIdleLock();
      } else {
        lastActivityAtRef.current = current;
      }
      pingKeepaliveIfNeeded(current);
    };

    const onVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const elapsed = Date.now() - lastActivityAtRef.current;
      if (elapsed >= MANAGE_INACTIVITY_MS) {
        void lockManage("auto");
      } else {
        scheduleIdleLock();
      }
    };

    scheduleIdleLock();

    const activityEvents: (keyof WindowEventMap)[] = [
      "pointerdown",
      "pointermove",
      "keydown",
      "wheel",
      "touchstart",
      "scroll",
    ];
    for (const evt of activityEvents) {
      window.addEventListener(evt, onActivity, { passive: true });
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      for (const evt of activityEvents) {
        window.removeEventListener(evt, onActivity);
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [isAdmin, lockManage]);

  const handleProjectSaved = (saved: PortfolioProject, isEdit: boolean) => {
    lastActivityAtRef.current = Date.now();
    lastKeepaliveAtRef.current = Date.now();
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
    lastActivityAtRef.current = Date.now();
    lastKeepaliveAtRef.current = Date.now();
    setProjects((prev) => prev.filter((p) => p.id !== deletedId));
    if (pinnedId === deletedId) setPinnedId(null);
    if (expandedId === deletedId) setExpandedId(null);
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
            Real deployed websites in live interactive windows. Hover on desktop
            or tap on mobile to explore without leaving the page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin ? (
            <>
              <span className="font-mono text-[11px] text-[#1A2C30]/65">
                Auto-locks after 5m idle
              </span>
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
                onClick={() => void lockManage("manual")}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border-2 border-[#1A2C30] bg-[#FEFFE0] px-4 py-2 font-mono text-xs font-bold uppercase text-[#1A2C30] transition-colors hover:bg-[#D0E86E] cursor-pointer"
              >
                <LockOpen className="h-3.5 w-3.5" />
                Lock Manage
              </button>
            </>
          ) : (
            <>
              {autoLockedNotice && (
                <span className="rounded-full border border-[#1A2C30]/30 bg-[#FEFFE0] px-3 py-1 font-mono text-[11px] text-[#1A2C30]/75">
                  Auto-locked after 5m idle
                </span>
              )}
              <button
                type="button"
                onClick={() => {
                  setAutoLockedNotice(false);
                  setAuthDialogOpen(true);
                }}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border-2 border-[#1A2C30]/35 bg-[#FEFFE0] px-4 py-1.5 font-mono text-xs font-bold uppercase text-[#1A2C30]/85 transition-all hover:border-[#1A2C30] hover:bg-[#D0E86E] hover:text-[#1A2C30] cursor-pointer"
              >
                <Lock className="h-3.5 w-3.5" />
                Manage
              </button>
            </>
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
              isAnotherExpanded={expandedId !== null && expandedId !== proj.id}
              onPinChange={setPinnedId}
              onExpandChange={(id, expanded) =>
                setExpandedId((prev) =>
                  expanded ? id : prev === id ? null : prev
                )
              }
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
          setAutoLockedNotice(false);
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
        onSessionExpired={() => void lockManage("auto")}
      />

      <PortfolioDeleteDialog
        project={deletingProject}
        onClose={() => setDeletingProject(null)}
        onDeleted={handleProjectDeleted}
        onSessionExpired={() => void lockManage("auto")}
      />
    </div>
  );
}
