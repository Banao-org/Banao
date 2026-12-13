"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const SESSION_KEY = "banao_intro_seen";

type SplashMode = "video" | "webp" | "logo";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [mode, setMode] = useState<SplashMode>("video");
  const [isPlaying, setIsPlaying] = useState(false);
  const [webpUrl, setWebpUrl] = useState<string | null>(null);
  const [webpReady, setWebpReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playingRef = useRef(false);
  const webpBlobRef = useRef<Blob | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

    // Pre-fetch animated WebP in background
    fetch("/intro.webp")
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob) webpBlobRef.current = blob;
      })
      .catch(() => {
        // Will fall back to static logo if needed
      });

    const triggerFallback = () => {
      if (playingRef.current) return;
      if (videoRef.current) {
        videoRef.current.pause();
      }

      if (webpBlobRef.current) {
        const url = URL.createObjectURL(webpBlobRef.current);
        objectUrlRef.current = url;
        setWebpUrl(url);
        setMode("webp");
        closeTimerRef.current = setTimeout(dismiss, 6200);
      } else {
        setMode("logo");
        closeTimerRef.current = setTimeout(dismiss, 900);
      }
    };

    const autoplayTimeout = setTimeout(triggerFallback, 1000);
    const failsafe = setTimeout(dismiss, 8500);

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
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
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
          {mode === "video" && (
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
                setMode("logo");
                closeTimerRef.current = setTimeout(dismiss, 900);
              }}
              className={`h-full w-full max-h-full max-w-full object-contain transition-opacity duration-200 ${
                isPlaying ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {mode === "webp" && webpUrl && (
            <img
              src={webpUrl}
              alt=""
              aria-hidden="true"
              onLoad={(e) => {
                const img = e.currentTarget;
                if (typeof img.decode === "function") {
                  img
                    .decode()
                    .then(() => setWebpReady(true))
                    .catch(() => setWebpReady(true));
                } else {
                  setWebpReady(true);
                }
              }}
              onError={() => {
                setMode("logo");
                closeTimerRef.current = setTimeout(dismiss, 900);
              }}
              className={`h-full w-full max-h-full max-w-full object-contain transition-opacity duration-200 ${
                webpReady ? "opacity-100" : "opacity-0"
              }`}
            />
          )}

          {mode === "logo" && (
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
