"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setVisible(false);
      return;
    }

    // Failsafe timeout so splash can never get stuck opaque
    const failsafe = setTimeout(() => {
      setVisible(false);
    }, 6500);

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.play().catch(() => {
        setVisible(false);
      });
    }

    return () => {
      clearTimeout(failsafe);
    };
  }, []);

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
          <video
            ref={videoRef}
            src="/intro.mp4"
            autoPlay
            muted
            playsInline
            preload="auto"
            onLoadedMetadata={(e) => {
              e.currentTarget.muted = true;
              e.currentTarget.playbackRate = 1.45;
            }}
            onEnded={() => setVisible(false)}
            onError={() => setVisible(false)}
            className="h-full w-full max-h-screen max-w-screen object-contain"
          />

          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute bottom-6 right-6 rounded-full border-2 border-[#1A2C30] bg-[#FEFFE0] px-4 py-1.5 font-mono text-xs font-bold uppercase text-[#1A2C30] shadow-[3px_3px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            Skip →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
