"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [imgReady, setImgReady] = useState(false);
  const [imgKey, setImgKey] = useState(0);

  const loadSafetyRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (loadSafetyRef.current) {
      clearTimeout(loadSafetyRef.current);
      loadSafetyRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  // Skip if prefers-reduced-motion is enabled, and handle Safari bfcache pageshow
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setVisible(false);
      return;
    }

    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        clearTimers();
        setImgReady(false);
        setImgKey((k) => k + 1);
        setVisible(true);
      }
    };

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Lock page scroll while splash is open, and start 6000ms load-safety timeout
  useEffect(() => {
    if (!visible) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    if (!imgReady) {
      loadSafetyRef.current = setTimeout(() => {
        setVisible(false);
      }, 6000);
    }

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      clearTimers();
    };
  }, [visible, imgReady]);

  const handleImageLoad = async (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (loadSafetyRef.current) {
      clearTimeout(loadSafetyRef.current);
      loadSafetyRef.current = null;
    }

    const img = e.currentTarget;
    try {
      if (typeof img.decode === "function") {
        await img.decode();
      }
    } catch {
      // Ignore decode errors and proceed to show
    }

    setImgReady(true);
    closeTimerRef.current = setTimeout(() => {
      setVisible(false);
    }, 6200);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            pointerEvents: "none",
            transition: { duration: 0.4, ease: "easeOut" },
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#F5F0EA]"
        >
          <img
            key={imgKey}
            src="/intro.webp"
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
            onLoad={handleImageLoad}
            onError={() => {
              clearTimers();
              setVisible(false);
            }}
            style={{
              opacity: imgReady ? 1 : 0,
              transition: "opacity 150ms ease-out",
            }}
            className="h-full w-full max-h-screen max-w-screen object-contain"
          />

          <button
            type="button"
            onClick={() => {
              clearTimers();
              setVisible(false);
            }}
            className="absolute bottom-6 right-6 rounded-full border-2 border-[#1A2C30] bg-[#FEFFE0] px-4 py-1.5 font-mono text-xs font-bold uppercase text-[#1A2C30] shadow-[3px_3px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            Skip →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
