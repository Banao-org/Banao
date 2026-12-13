"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

const SESSION_KEY = "banao_intro_seen";
export const SHOW_ONCE_PER_SESSION = true;

type SplashMode = "video" | "webp" | "logo";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [mode, setMode] = useState<SplashMode>("video");
  const [isPlaying, setIsPlaying] = useState(false);
  const [webpUrl, setWebpUrl] = useState<string | null>(null);
  const [webpReady, setWebpReady] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const decidedRef = useRef(false);
  const webpBlobRef = useRef<Blob | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const autoplayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const webpLoadTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const failsafeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = () => {
    if (SHOW_ONCE_PER_SESSION) {
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        // Ignore Safari Private Browsing storage errors
      }
    }
    setVisible(false);
    setTimeout(() => {
      document.documentElement.dataset.intro = "skip";
    }, 450);
  };

  const switchToLogo = () => {
    if (webpLoadTimerRef.current) {
      clearTimeout(webpLoadTimerRef.current);
      webpLoadTimerRef.current = null;
    }
    setMode("logo");
    closeTimerRef.current = setTimeout(dismiss, 900);
  };

  useEffect(() => {
    const introState = document.documentElement.dataset.intro;
    if (SHOW_ONCE_PER_SESSION && introState === "skip") {
      setVisible(false);
      return;
    }

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      dismiss();
      return;
    }

    // Pre-fetch animated WebP in background
    fetch("/intro.webp")
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (blob) webpBlobRef.current = blob;
      })
      .catch(() => {
        // Direct /intro.webp URL or logo fallback will handle it
      });

    const triggerFallback = () => {
      if (decidedRef.current) return;
      decidedRef.current = true;

      if (autoplayTimerRef.current) {
        clearTimeout(autoplayTimerRef.current);
        autoplayTimerRef.current = null;
      }
      if (videoRef.current) {
        videoRef.current.pause();
      }

      if (webpBlobRef.current) {
        const url = URL.createObjectURL(webpBlobRef.current);
        objectUrlRef.current = url;
        setWebpUrl(url);
      } else {
        setWebpUrl("/intro.webp");
      }

      setMode("webp");

      // Restart failsafe to 12s so WebP never gets cut short
      if (failsafeTimerRef.current) clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = setTimeout(dismiss, 12000);

      // If WebP hasn't loaded within 4000ms, fall back to static logo
      webpLoadTimerRef.current = setTimeout(switchToLogo, 4000);
    };

    autoplayTimerRef.current = setTimeout(triggerFallback, 1000);
    failsafeTimerRef.current = setTimeout(dismiss, 12000);

    const video = videoRef.current;
    if (video) {
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.playbackRate = 1.45;
      video.play().catch(triggerFallback);
    }

    return () => {
      if (autoplayTimerRef.current) clearTimeout(autoplayTimerRef.current);
      if (webpLoadTimerRef.current) clearTimeout(webpLoadTimerRef.current);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
      if (failsafeTimerRef.current) clearTimeout(failsafeTimerRef.current);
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
          className="intro-splash-overlay fixed inset-0 z-50 items-center justify-center bg-[#F5F0EA]"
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
                if (decidedRef.current) return;
                decidedRef.current = true;
                if (autoplayTimerRef.current) {
                  clearTimeout(autoplayTimerRef.current);
                  autoplayTimerRef.current = null;
                }
                setIsPlaying(true);
              }}
              onEnded={dismiss}
              onError={() => {
                if (decidedRef.current) return;
                decidedRef.current = true;
                if (autoplayTimerRef.current) {
                  clearTimeout(autoplayTimerRef.current);
                  autoplayTimerRef.current = null;
                }
                switchToLogo();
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
                if (webpLoadTimerRef.current) {
                  clearTimeout(webpLoadTimerRef.current);
                  webpLoadTimerRef.current = null;
                }
                const startCloseTimer = () => {
                  setWebpReady(true);
                  closeTimerRef.current = setTimeout(dismiss, 6200);
                };
                const img = e.currentTarget;
                if (typeof img.decode === "function") {
                  img
                    .decode()
                    .then(startCloseTimer)
                    .catch(startCloseTimer);
                } else {
                  startCloseTimer();
                }
              }}
              onError={switchToLogo}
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
