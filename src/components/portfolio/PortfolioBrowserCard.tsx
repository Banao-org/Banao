"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  Globe,
  Loader2,
  Maximize2,
  Minimize2,
  Pencil,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  formatDisplayHost,
  type PortfolioProject,
  type ProbeMetadata,
  type ProbeResult,
} from "@/lib/portfolio-types";

const DESKTOP_VIEWPORT_WIDTH = 1280;
const DESKTOP_VIEWPORT_HEIGHT = 880;

type ExpansionMode = "compact" | "hover" | "pinned";

interface BoxRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface PortfolioBrowserCardProps {
  project: PortfolioProject;
  isAdmin: boolean;
  isAnyPinned: boolean;
  onPinChange: (projectId: string | null) => void;
  onEdit: (project: PortfolioProject) => void;
  onDelete: (project: PortfolioProject) => void;
}

function buildFlipTransform(from: BoxRect, to: BoxRect): string {
  const dx = Math.round(from.left - to.left);
  const dy = Math.round(from.top - to.top);
  const sx = from.width / Math.max(to.width, 1);
  const sy = from.height / Math.max(to.height, 1);
  return `translate3d(${dx}px, ${dy}px, 0) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
}

export function PortfolioBrowserCard({
  project,
  isAdmin,
  isAnyPinned,
  onPinChange,
  onEdit,
  onDelete,
}: PortfolioBrowserCardProps) {
  const slotRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const collapseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);

  const [isNearViewport, setIsNearViewport] = useState(false);
  const [canHover, setCanHover] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [expansionMode, setExpansionMode] = useState<ExpansionMode>("compact");
  const [floatingBox, setFloatingBox] = useState<BoxRect | null>(null);
  const [flipTransform, setFlipTransform] = useState<string | null>(null);
  const [flipTransitionEnabled, setFlipTransitionEnabled] = useState(false);
  const [isElevated, setIsElevated] = useState(false);

  const [stageSize, setStageSize] = useState({ width: 380, height: 220 });

  // Probe & metadata lifecycle (lightweight at rest; iframe only mounts while expanded)
  const [probeState, setProbeState] = useState<{
    status: "idle" | "checking" | "allowed" | "blocked";
    reason?: string;
    meta?: ProbeMetadata;
  }>({ status: "idle" });
  const [ogImageFailed, setOgImageFailed] = useState(false);
  const [faviconFailed, setFaviconFailed] = useState(false);

  const [shouldMountIframe, setShouldMountIframe] = useState(false);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeTimedOut, setIframeTimedOut] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);

  const isExpanded = expansionMode !== "compact";
  const isFloating = floatingBox !== null;

  // Detect hover capability & reduced motion
  useEffect(() => {
    const hoverMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const sync = () => {
      setCanHover(hoverMq.matches && window.innerWidth >= 768);
      setReducedMotion(motionMq.matches);
    };
    sync();

    hoverMq.addEventListener("change", sync);
    motionMq.addEventListener("change", sync);
    window.addEventListener("resize", sync);
    return () => {
      hoverMq.removeEventListener("change", sync);
      motionMq.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  // Lazy-fetch site metadata + framing headers when card approaches viewport
  useEffect(() => {
    const el = slotRef.current;
    if (!el || isNearViewport) return;

    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          obs.disconnect();
        }
      },
      { rootMargin: "160px 0px", threshold: 0.01 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [isNearViewport]);

  // Track stage size for crisp 1280px desktop virtual viewport scaling
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const updateSize = () => {
      const rect = stage.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStageSize((prev) =>
          Math.abs(prev.width - rect.width) < 1 &&
          Math.abs(prev.height - rect.height) < 1
            ? prev
            : { width: rect.width, height: rect.height }
        );
      }
    };
    updateSize();

    const ro = new ResizeObserver(updateSize);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  // Fetch OG metadata & framing policy (no iframe mounted until hover/click)
  useEffect(() => {
    if (!isNearViewport) return;

    const controller = new AbortController();

    const runProbe = async () => {
      try {
        const res = await fetch(
          `/api/portfolio/probe?url=${encodeURIComponent(project.url)}`,
          { signal: controller.signal }
        );
        const data = (await res.json()) as ProbeResult;
        if (controller.signal.aborted) return;
        setOgImageFailed(false);
        setFaviconFailed(false);
        if (data.embeddable) {
          setProbeState({ status: "allowed", meta: data.meta });
        } else {
          setProbeState({
            status: "blocked",
            reason:
              data.reason ||
              "This website restricts embedding inside an iframe.",
            meta: data.meta,
          });
        }
      } catch (err) {
        if (
          controller.signal.aborted ||
          (err instanceof Error && err.name === "AbortError")
        ) {
          return;
        }
        setProbeState({ status: "allowed" });
      }
    };

    void runProbe();

    return () => controller.abort();
  }, [isNearViewport, project.url, reloadNonce]);

  // Timeout guard if live iframe stalls while expanded
  useEffect(() => {
    if (!shouldMountIframe || probeState.status !== "allowed" || iframeLoaded) {
      return;
    }

    const timer = setTimeout(() => {
      setIframeTimedOut(true);
    }, 12000);
    return () => clearTimeout(timer);
  }, [shouldMountIframe, probeState.status, iframeLoaded, reloadNonce]);

  const computeTargetRect = useCallback(
    (mode: "hover" | "pinned", compactRect: DOMRect): BoxRect => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isMobile = vw < 768;

      if (mode === "pinned" && isMobile) {
        const width = Math.max(280, vw - 20);
        const height = Math.min(vh - 28, Math.round(vh * 0.88));
        return {
          width,
          height,
          left: Math.round((vw - width) / 2),
          top: Math.round((vh - height) / 2),
        };
      }

      const maxW =
        mode === "pinned"
          ? Math.min(1120, Math.round(vw * 0.88))
          : Math.min(940, Math.round(vw * 0.78));
      const maxH =
        mode === "pinned"
          ? Math.min(780, Math.round(vh * 0.85))
          : Math.min(690, Math.round(vh * 0.78));

      const zoom = Math.max(
        1.15,
        Math.min(
          maxW / Math.max(compactRect.width, 1),
          maxH / Math.max(compactRect.height, 1)
        )
      );
      const width = Math.round(compactRect.width * zoom);
      const height = Math.round(compactRect.height * zoom);

      if (mode === "pinned") {
        return {
          width,
          height,
          left: Math.round((vw - width) / 2),
          top: Math.max(24, Math.round((vh - height) / 2)),
        };
      }

      const cx = compactRect.left + compactRect.width / 2;
      const cy = compactRect.top + compactRect.height / 2;
      let left = Math.round(cx - width / 2);
      let top = Math.round(cy - height / 2);

      left = Math.max(20, Math.min(left, vw - width - 20));
      top = Math.max(82, Math.min(top, vh - height - 20));

      const ptr = lastPointerRef.current;
      if (ptr) {
        if (ptr.x < left + 12) left = Math.max(12, ptr.x - 32);
        if (ptr.x > left + width - 12) {
          left = Math.min(vw - width - 12, ptr.x - width + 32);
        }
        if (ptr.y < top + 12) top = Math.max(12, ptr.y - 32);
        if (ptr.y > top + height - 12) {
          top = Math.min(vh - height - 12, ptr.y - height + 32);
        }
      }

      return { top, left, width, height };
    },
    []
  );

  const openExpanded = useCallback(
    (mode: "hover" | "pinned") => {
      if (collapseTimerRef.current) {
        clearTimeout(collapseTimerRef.current);
        collapseTimerRef.current = null;
      }

      const slot = slotRef.current;
      const frame = frameRef.current;
      if (!slot) return;

      const slotRect = slot.getBoundingClientRect();
      const currentRect = (frame ?? slot).getBoundingClientRect();
      const targetRect = computeTargetRect(mode, slotRect);

      if (mode === "pinned") {
        onPinChange(project.id);
      }

      setIsNearViewport(true);
      setShouldMountIframe(true);

      if (floatingBox) {
        setExpansionMode(mode);
        setFlipTransitionEnabled(true);
        setFloatingBox(targetRect);
        setFlipTransform("translate3d(0px, 0px, 0) scale(1, 1)");
        setIsElevated(true);
        return;
      }

      const inverseTransform = buildFlipTransform(currentRect, targetRect);

      setExpansionMode(mode);
      setFlipTransitionEnabled(false);
      setIsElevated(false);
      setFloatingBox(targetRect);
      setFlipTransform(inverseTransform);

      requestAnimationFrame(() => {
        void frameRef.current?.getBoundingClientRect();
        requestAnimationFrame(() => {
          setFlipTransitionEnabled(true);
          setIsElevated(true);
          setFlipTransform("translate3d(0px, 0px, 0) scale(1, 1)");
        });
      });
    },
    [computeTargetRect, floatingBox, onPinChange, project.id]
  );

  const collapseToCompact = useCallback(() => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (expansionMode === "pinned") {
      onPinChange(null);
    }
    setExpansionMode("compact");
    setIsElevated(false);

    const slot = slotRef.current;
    if (!slot || !floatingBox) {
      setFloatingBox(null);
      setFlipTransform(null);
      setFlipTransitionEnabled(false);
      setShouldMountIframe(false);
      setIframeLoaded(false);
      setIframeTimedOut(false);
      return;
    }

    const slotRect = slot.getBoundingClientRect();
    setFlipTransitionEnabled(true);
    setFlipTransform(buildFlipTransform(slotRect, floatingBox));

    const delay = reducedMotion ? 20 : 420;
    collapseTimerRef.current = setTimeout(() => {
      setFloatingBox(null);
      setFlipTransform(null);
      setFlipTransitionEnabled(false);
      // Unload live iframe on collapse so compact gallery stays completely lag-free
      setShouldMountIframe(false);
      setIframeLoaded(false);
      setIframeTimedOut(false);
    }, delay);
  }, [expansionMode, floatingBox, onPinChange, reducedMotion]);

  // Esc key & resize handling for pinned/expanded mode
  useEffect(() => {
    if (!isExpanded) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        collapseToCompact();
      }
    };
    const onResize = () => {
      const slot = slotRef.current;
      if (!slot) return;
      const mode = expansionMode === "pinned" ? "pinned" : "hover";
      setFloatingBox(computeTargetRect(mode, slot.getBoundingClientRect()));
      setFlipTransform("translate3d(0px, 0px, 0) scale(1, 1)");
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [isExpanded, expansionMode, collapseToCompact, computeTargetRect]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (collapseTimerRef.current) clearTimeout(collapseTimerRef.current);
    };
  }, []);

  const handleMouseEnter = (e: React.MouseEvent<HTMLElement>) => {
    if (!canHover || isAnyPinned || expansionMode === "pinned") return;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      openExpanded("hover");
    }, 160);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!isFloating) {
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    }
  };

  const handleMouseLeave = () => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    if (expansionMode === "hover") {
      collapseToCompact();
    }
  };

  const handleRetry = (e: React.MouseEvent) => {
    e.stopPropagation();
    setProbeState((prev) => ({ status: "checking", meta: prev.meta }));
    setIframeLoaded(false);
    setIframeTimedOut(false);
    setReloadNonce((n) => n + 1);
  };

  // Virtual desktop scaling math (locked 1280x880 prevents resize reflow inside iframe)
  const virtualWidth =
    stageSize.width > DESKTOP_VIEWPORT_WIDTH
      ? stageSize.width
      : DESKTOP_VIEWPORT_WIDTH;
  const scale = stageSize.width > 0 ? stageSize.width / virtualWidth : 0.3;
  const virtualHeight = Math.max(
    DESKTOP_VIEWPORT_HEIGHT,
    Math.ceil(stageSize.height / Math.max(scale, 0.1))
  );

  const displayHost = formatDisplayHost(project.url);
  const meta = probeState.meta;
  const hasOgPreview = Boolean(meta?.ogImage && !ogImageFailed);
  const hasFavicon = Boolean(meta?.favicon && !faviconFailed);

  const showBlockedFallback =
    shouldMountIframe &&
    (probeState.status === "blocked" || (iframeTimedOut && !iframeLoaded));
  const showIframeLoadingOverlay =
    shouldMountIframe &&
    !showBlockedFallback &&
    (probeState.status === "idle" ||
      probeState.status === "checking" ||
      (probeState.status === "allowed" && !iframeLoaded));

  return (
    <div
      ref={slotRef}
      className="relative h-[340px] sm:h-[360px] w-full"
      data-portfolio-card-id={project.id}
      data-expanded={isExpanded ? "true" : "false"}
    >
      {/* Matte backdrop overlay */}
      {isFloating && (
        <div
          aria-hidden="true"
          onClick={() => {
            if (expansionMode === "pinned") {
              collapseToCompact();
            }
          }}
          className={`fixed inset-0 transition-opacity duration-[400ms] ease-out ${
            expansionMode === "pinned"
              ? "z-50 bg-[#1A2C30]/55 overscroll-contain"
              : "z-[45] pointer-events-none bg-[#1A2C30]/20"
          } ${isElevated ? "opacity-100" : "opacity-0"}`}
        />
      )}

      {/* Single persistent browser window container */}
      <article
        ref={frameRef}
        onMouseEnter={handleMouseEnter}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          floatingBox
            ? {
                position: "fixed",
                top: `${floatingBox.top}px`,
                left: `${floatingBox.left}px`,
                width: `${floatingBox.width}px`,
                height: `${floatingBox.height}px`,
                zIndex: expansionMode === "pinned" ? 60 : 55,
                transformOrigin: "top left",
                transform:
                  flipTransform ?? "translate3d(0px, 0px, 0) scale(1, 1)",
                willChange: "transform",
                transition:
                  reducedMotion || !flipTransitionEnabled
                    ? "none"
                    : isElevated
                      ? "transform 460ms cubic-bezier(0.32, 0.72, 0, 1), box-shadow 420ms ease"
                      : "transform 400ms cubic-bezier(0.32, 0.72, 0, 1), box-shadow 360ms ease",
              }
            : undefined
        }
        className={`flex flex-col overflow-hidden rounded-3xl border-[2.5px] border-[#1A2C30] bg-[#FEFFE0] ${
          isFloating
            ? `${
                isElevated
                  ? "shadow-[0_24px_64px_rgba(26,44,48,0.28)]"
                  : "shadow-[0_8px_24px_rgba(26,44,48,0.10)]"
              } overscroll-contain`
            : "relative h-full w-full shadow-[0_8px_24px_rgba(26,44,48,0.09)] transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(26,44,48,0.15)]"
        }`}
      >
        {/* Browser Chrome Header */}
        <header
          onClick={() => {
            if (!isExpanded) {
              openExpanded("pinned");
            }
          }}
          className={`flex shrink-0 items-center justify-between gap-2 border-b-[2.5px] border-[#1A2C30] bg-[#F5F0EA] px-3.5 py-2.5 ${
            !isExpanded ? "cursor-pointer" : ""
          }`}
        >
          {/* Traffic Light Window Dots (Banao palette) */}
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full border border-[#1A2C30] bg-[#B5185F]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#1A2C30] bg-[#D0E86E]" />
            <span className="h-2.5 w-2.5 rounded-full border border-[#1A2C30] bg-[#35C1C2]" />
          </div>

          {/* Address Bar with auto-fetched favicon */}
          <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full border-[1.5px] border-[#1A2C30]/35 bg-[#FEFFE0] px-2.5 py-1">
            {showIframeLoadingOverlay ? (
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#B5185F]" />
            ) : showBlockedFallback ? (
              <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#B5185F]" />
            ) : hasFavicon ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={meta!.favicon}
                alt=""
                width={14}
                height={14}
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setFaviconFailed(true)}
                className="h-3.5 w-3.5 shrink-0 rounded-sm object-contain"
              />
            ) : (
              <Globe className="h-3.5 w-3.5 shrink-0 text-[#35C1C2]" />
            )}
            <span className="truncate font-mono text-[11px] font-medium text-[#1A2C30]/85">
              {displayHost}
            </span>
          </div>

          {/* Window Actions */}
          <div
            className="flex shrink-0 items-center gap-1"
            onClick={(e) => e.stopPropagation()}
          >
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => onEdit(project)}
                  aria-label={`Edit ${project.name}`}
                  title="Edit project"
                  className="flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-[#1A2C30] bg-[#FEFFE0] text-[#1A2C30] transition-colors hover:bg-[#D0E86E] cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(project)}
                  aria-label={`Delete ${project.name}`}
                  title="Delete project"
                  className="flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-[#1A2C30] bg-[#FEFFE0] text-[#B5185F] transition-colors hover:bg-[#B5185F] hover:text-[#FEFFE0] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}

            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${project.name} in a new tab`}
              title="Open live website"
              className="flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-[#1A2C30] bg-[#FEFFE0] text-[#1A2C30] transition-colors hover:bg-[#35C1C2] cursor-pointer"
            >
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            {isExpanded ? (
              <button
                type="button"
                onClick={collapseToCompact}
                aria-label={`Close expanded preview of ${project.name}`}
                title="Close preview"
                className="flex h-7 items-center gap-1 rounded-full border-[1.5px] border-[#1A2C30] bg-[#B5185F] px-2.5 font-mono text-[11px] font-bold text-[#FEFFE0] transition-transform hover:scale-105 cursor-pointer"
              >
                <Minimize2 className="h-3 w-3 hidden sm:inline" />
                <X className="h-3.5 w-3.5 sm:hidden" />
                <span className="hidden sm:inline">Close</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openExpanded("pinned")}
                aria-label={`Expand preview of ${project.name}`}
                title="Expand preview"
                className="flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-[#1A2C30] bg-[#D0E86E] text-[#1A2C30] transition-transform hover:scale-105 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </header>

        {/* Browser Viewport Stage: lightweight OG/branded preview at rest, live iframe ONLY on hover/tap */}
        <div
          ref={stageRef}
          onClick={() => {
            if (!isExpanded) {
              openExpanded("pinned");
            }
          }}
          className={`relative flex-1 overflow-hidden bg-[#FAF6F0] [contain:layout_paint] ${
            !isExpanded ? "cursor-pointer" : ""
          }`}
        >
          {/* Compact / Rest Preview (OG image or crisp branded fallback) */}
          {(!shouldMountIframe || !iframeLoaded) && !showBlockedFallback && (
            <div className="absolute inset-0">
              {hasOgPreview ? (
                <div className="relative h-full w-full bg-[#1A2C30]/5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={meta!.ogImage}
                    alt={`${project.name} preview`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setOgImageFailed(true)}
                    className="h-full w-full object-cover object-top"
                  />
                  {/* Subtle title + interactive cue bar */}
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-[#1A2C30]/85 via-[#1A2C30]/50 to-transparent px-3.5 pt-6 pb-2.5">
                    <span className="truncate font-mono text-[11px] font-medium text-[#FEFFE0]">
                      {meta?.title || project.name}
                    </span>
                    <span className="shrink-0 rounded-full border border-[#1A2C30] bg-[#D0E86E] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1A2C30]">
                      {canHover ? "Hover for live" : "Tap for live"}
                    </span>
                  </div>
                </div>
              ) : (
                /* Branded Banao Fallback Canvas when site has no og:image */
                <div
                  style={{
                    backgroundImage:
                      "linear-gradient(to right, rgba(26,44,48,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(26,44,48,0.06) 1px, transparent 1px)",
                    backgroundSize: "20px 20px",
                  }}
                  className="flex h-full w-full flex-col items-center justify-center p-5 text-center"
                >
                  <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#1A2C30] bg-[#FEFFE0] shadow-[0_4px_12px_rgba(26,44,48,0.12)]">
                    {hasFavicon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={meta!.favicon}
                        alt=""
                        width={24}
                        height={24}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        onError={() => setFaviconFailed(true)}
                        className="h-6 w-6 rounded object-contain"
                      />
                    ) : (
                      <Sparkles className="h-5 w-5 text-[#B5185F]" />
                    )}
                  </div>

                  <p className="max-w-[90%] truncate font-display text-sm sm:text-base font-extrabold text-[#1A2C30]">
                    {meta?.title || project.name}
                  </p>
                  <p className="mt-0.5 max-w-[85%] truncate font-mono text-[11px] text-[#1A2C30]/60">
                    {displayHost}
                  </p>

                  <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-[#1A2C30] bg-[#D0E86E] px-3 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1A2C30] shadow-[2px_2px_0px_#1A2C30]">
                    {canHover
                      ? "Hover to launch live site"
                      : "Tap to launch live site"}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Live interactive iframe mounted ONLY while expanded, unloaded on collapse */}
          {shouldMountIframe && probeState.status === "allowed" && (
            <iframe
              key={`${project.id}-${project.url}-${reloadNonce}`}
              src={project.url}
              title={`Live preview of ${project.name}`}
              allow="fullscreen"
              referrerPolicy="strict-origin-when-cross-origin"
              onLoad={() => {
                setIframeLoaded(true);
                setIframeTimedOut(false);
              }}
              onError={() => {
                setProbeState((prev) => ({
                  status: "blocked",
                  reason:
                    "This website refused to load inside an embedded frame.",
                  meta: prev.meta,
                }));
              }}
              style={{
                width: `${virtualWidth}px`,
                height: `${virtualHeight}px`,
                transform: `scale(${scale})`,
                transformOrigin: "top left",
              }}
              className={`relative z-10 block border-0 bg-white transition-opacity duration-300 ${
                iframeLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {/* Loading Indicator Overlay while expanded iframe connects */}
          {showIframeLoadingOverlay && (
            <div
              aria-live="polite"
              className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FAF6F0]/80 backdrop-blur-[2px] p-6 text-center"
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#1A2C30] bg-[#D0E86E] shadow-[3px_3px_0px_#1A2C30]">
                <Loader2 className="h-5 w-5 animate-spin text-[#1A2C30]" />
              </div>
              <p className="font-mono text-xs font-bold text-[#1A2C30]">
                Launching live website…
              </p>
              <p className="mt-1 max-w-xs truncate font-mono text-[11px] text-[#1A2C30]/70">
                {displayHost}
              </p>
            </div>
          )}

          {/* Blocked / Failed Load Fallback State */}
          {showBlockedFallback && (
            <div
              style={{
                backgroundImage:
                  "linear-gradient(to right, rgba(26,44,48,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(26,44,48,0.06) 1px, transparent 1px)",
                backgroundSize: "22px 22px",
              }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#FAF6F0] p-5 sm:p-8 text-center"
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#1A2C30] bg-[#FEFFE0] shadow-[0_4px_12px_rgba(26,44,48,0.12)]">
                <ShieldAlert className="h-5 w-5 text-[#B5185F]" />
              </div>

              <span className="rounded-full border border-[#1A2C30] bg-[#D0E86E] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#1A2C30]">
                Preview Restricted
              </span>

              <p className="mt-2.5 max-w-sm text-xs sm:text-sm font-medium text-[#1A2C30]/85 leading-relaxed">
                {iframeTimedOut && probeState.status !== "blocked"
                  ? "This site took too long to finish rendering inside the preview window."
                  : probeState.reason ||
                    "This site’s security headers prevent iframe embedding."}
              </p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1A2C30] bg-[#B5185F] px-4 py-1.5 font-display text-xs font-bold text-[#FEFFE0] shadow-[3px_3px_0px_#1A2C30] transition-transform hover:-translate-y-0.5"
                >
                  Open Live Site
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#1A2C30] bg-[#FEFFE0] px-3.5 py-1.5 font-mono text-xs font-bold text-[#1A2C30] transition-colors hover:bg-[#35C1C2] cursor-pointer"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Minimal Project Info Footer */}
        <footer
          onClick={() => {
            if (!isExpanded) {
              openExpanded("pinned");
            }
          }}
          className={`shrink-0 border-t-[2px] border-[#1A2C30] bg-[#FEFFE0] px-4 py-3 ${
            !isExpanded ? "cursor-pointer" : ""
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate font-display text-base sm:text-lg font-extrabold text-[#1A2C30]">
                  {project.name}
                </h3>
                {project.category && (
                  <span className="rounded-full border border-[#1A2C30] bg-[#D0E86E] px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-[#1A2C30]">
                    {project.category}
                  </span>
                )}
              </div>

              {project.description && (
                <p
                  className={`mt-1 text-xs sm:text-sm text-[#1A2C30]/80 ${
                    isExpanded ? "" : "line-clamp-1"
                  }`}
                >
                  {project.description}
                </p>
              )}
            </div>

            {project.tags && project.tags.length > 0 && (
              <div className="hidden sm:flex shrink-0 flex-wrap justify-end gap-1">
                {project.tags.slice(0, isExpanded ? 6 : 2).map((tag) => (
                  <span
                    key={tag}
                    className="rounded border border-[#1A2C30]/30 bg-[#F5F0EA] px-2 py-0.5 font-mono text-[10px] font-bold text-[#1A2C30]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </footer>
      </article>
    </div>
  );
}
