"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [imgKey, setImgKey] = useState(0);

  const imgRef = useRef<HTMLImageElement | null>(null);
  const readyCalledRef = useRef(false);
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
        readyCalledRef.current = false;
        setImgKey((k) => k + 1);
        setVisible(true);
      }
    };

    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Lock page scroll while splash is open, and attach native load/error listeners
  useEffect(() => {
    if (!visible) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onReady = () => {
      if (readyCalledRef.current) return;
      readyCalledRef.current = true;
      if (loadSafetyRef.current) {
        clearTimeout(loadSafetyRef.current);
        loadSafetyRef.current = null;
      }
      closeTimerRef.current = setTimeout(() => {
        setVisible(false);
      }, 6200);
    };

    const onError = () => {
      clearTimers();
      setVisible(false);
    };

    loadSafetyRef.current = setTimeout(() => {
      if (!readyCalledRef.current) {
        setVisible(false);
      }
    }, 6000);

    const img = imgRef.current;
    if (img) {
      if (img.complete && img.naturalWidth > 0) {
        onReady();
      } else {
        img.addEventListener("load", onReady);
        img.addEventListener("error", onError);
      }
    }

    return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (img) {
        img.removeEventListener("load", onReady);
        img.removeEventListener("error", onError);
      }
      clearTimers();
    };
  }, [visible, imgKey]);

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
            ref={imgRef}
            key={imgKey}
            src="/intro.webp"
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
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
