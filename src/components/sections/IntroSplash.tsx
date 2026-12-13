"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const SESSION_KEY = "banao_intro_seen";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [fallbackLogo, setFallbackLogo] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playingRef = useRef(false);

  const dismiss = () => {
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      // Ignore Safari Private Browsing storage errors
    }
    setVisible(false);
  };

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      dismiss();
      return;
    }

    try {
      if (sessionStorage.getItem(SESSION_KEY) === "1") {
        setVisible(false);
        return;
      }
    } catch {
      // Ignore storage errors
    }

    const triggerFallback = () => {
      if (playingRef.current) return;
      setFallbackLogo(true);
      setTimeout(dismiss, 900);
    };

    // If playing hasn't fired within 1000ms (e.g. Low Power Mode), show static logo
    const autoplayTimeout = setTimeout(triggerFallback, 1000);
    // Hard 7s failsafe
    const failsafe = setTimeout(dismiss, 7000);

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.playbackRate = 1.45;
      video.play().catch(triggerFallback);
    }

    return () => {
      clearTimeout(autoplayTimeout);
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
          {!fallbackLogo ? (
            <video
              ref={videoRef}
              src="/intro.mp4"
              autoPlay
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              disableRemotePlayback
              x-webkit-airplay="deny"
              onPlaying={() => {
                playingRef.current = true;
                setIsPlaying(true);
              }}
              onEnded={dismiss}
              onError={() => {
                setFallbackLogo(true);
                setTimeout(dismiss, 900);
              }}
              className={`h-full w-full max-h-full max-w-full object-contain transition-opacity duration-200 ${
                isPlaying ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <motion.img
              src="/logo.png"
              alt="Banao! & Co."
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="h-24 sm:h-32 w-auto object-contain"
            />
          )}

          <button
            type="button"
            onClick={dismiss}
            className="absolute bottom-6 right-6 rounded-full border-2 border-[#1A2C30] bg-[#FEFFE0] px-4 py-1.5 font-mono text-xs font-bold uppercase text-[#1A2C30] shadow-[3px_3px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 cursor-pointer"
          >
            Skip →
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
