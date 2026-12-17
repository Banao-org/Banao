"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function IntroSplash() {
  const [visible, setVisible] = useState(true);
  const [videoKey, setVideoKey] = useState(0);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playStartedRef = useRef(false);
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
        playStartedRef.current = false;
        setAutoplayBlocked(false);
        setVideoKey((k) => k + 1);
        setVisible(true);
      }
    };

    window.addEventListener("pageshow", onPageShow);
    const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) {
      clearTimers();
      setVisible(false);
      return;
    }
    clearTimers();
    setAutoplayBlocked(false);
    video.muted = true;
    video.playsInline = true;
    loadSafetyRef.current = setTimeout(() => {
      if (!playStartedRef.current) {
        setVisible(false);
      }
    }, 6000);
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        clearTimers();
        setVisible(false);
      });
    }
  };

  return () => window.removeEventListener("pageshow", onPageShow);
  }, []);

  // Lock page scroll while splash is open, and manage video playback lifecycle
  useEffect(() => {
    if (!visible) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      return;
    }

    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";

    const onPlaying = () => {
      if (playStartedRef.current) return;
      playStartedRef.current = true;
      if (loadSafetyRef.current) {
        clearTimeout(loadSafetyRef.current);
        loadSafetyRef.current = null;
      }
      // Fallback close timer in case `ended` does not fire (video is ~8.5s)
      closeTimerRef.current = setTimeout(() => {
        setVisible(false);
      }, 10000);
    };

    const onEnded = () => {
      clearTimers();
      setVisible(false);
    };

    const onError = () => {
      clearTimers();
      setVisible(false);
    };

    loadSafetyRef.current = setTimeout(() => {
      if (!playStartedRef.current) {
        setVisible(false);
      }
    }, 6000);

    const video = videoRef.current;
    if (video) {
      // Ensure muted & playsInline are set imperatively for iOS Safari / Android autoplay
      video.muted = true;
      video.playsInline = true;
      video.setAttribute("webkit-playsinline", "true");

      const attemptPlay = () => {
        if (!video.paused) return;
        const playPromise = video.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            // Ignore AbortError caused by React StrictMode remounts
            if (err?.name === "AbortError") return;
            // Autoplay blocked (e.g. iOS Low Power Mode): show tap-to-play button
            clearTimers();
            setAutoplayBlocked(true);
          });
        }
      };

      video.addEventListener("playing", onPlaying);
      video.addEventListener("ended", onEnded);
      video.addEventListener("error", onError);
      video.addEventListener("loadeddata", attemptPlay, { once: true });
      video.addEventListener("canplay", attemptPlay, { once: true });

      attemptPlay();

      const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) {
      clearTimers();
      setVisible(false);
      return;
    }
    clearTimers();
    setAutoplayBlocked(false);
    video.muted = true;
    video.playsInline = true;
    loadSafetyRef.current = setTimeout(() => {
      if (!playStartedRef.current) {
        setVisible(false);
      }
    }, 6000);
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        clearTimers();
        setVisible(false);
      });
    }
  };

  return () => {
        document.documentElement.style.overflow = "";
        document.body.style.overflow = "";
        video.removeEventListener("playing", onPlaying);
        video.removeEventListener("ended", onEnded);
        video.removeEventListener("error", onError);
        video.removeEventListener("loadeddata", attemptPlay);
        video.removeEventListener("canplay", attemptPlay);
        clearTimers();
      };
    }

    const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) {
      clearTimers();
      setVisible(false);
      return;
    }
    clearTimers();
    setAutoplayBlocked(false);
    video.muted = true;
    video.playsInline = true;
    loadSafetyRef.current = setTimeout(() => {
      if (!playStartedRef.current) {
        setVisible(false);
      }
    }, 6000);
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        clearTimers();
        setVisible(false);
      });
    }
  };

  return () => {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      clearTimers();
    };
  }, [visible, videoKey]);

  const handleManualPlay = () => {
    const video = videoRef.current;
    if (!video) {
      clearTimers();
      setVisible(false);
      return;
    }
    clearTimers();
    setAutoplayBlocked(false);
    video.muted = true;
    video.playsInline = true;
    loadSafetyRef.current = setTimeout(() => {
      if (!playStartedRef.current) {
        setVisible(false);
      }
    }, 6000);
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        clearTimers();
        setVisible(false);
      });
    }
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
          <video
            ref={videoRef}
            key={videoKey}
            autoPlay
            muted
            playsInline
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
            className="h-full w-full max-h-screen max-w-screen object-contain"
          >
            <source src="/Banao_video.mp4" type="video/mp4" />
          </video>

          {autoplayBlocked && (
            <button
              type="button"
              onClick={handleManualPlay}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-full border-2 border-[#1A2C30] bg-[#FEFFE0] px-5 py-2 font-mono text-xs font-bold uppercase text-[#1A2C30] shadow-[3px_3px_0px_#1A2C30] transition-transform hover:-translate-y-0.5 cursor-pointer"
            >
              ▶ Play Intro
            </button>
          )}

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
