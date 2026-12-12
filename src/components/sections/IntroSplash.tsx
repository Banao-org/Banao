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

    const video = videoRef.current;
    if (video) {
      // Speed up 8s video to ~5.5s
      video.playbackRate = 1.45;
      video.play().catch(() => {
        // If autoplay is blocked, dismiss splash so site is accessible
        setVisible(false);
      });
    }
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeOut" } }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#F5F0EA]"
        >
          <video
            ref={videoRef}
            src="/intro.mp4"
            autoPlay
            muted
            playsInline
            onEnded={() => setVisible(false)}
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
