"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CURTAIN_EASE, REVEAL_EASE } from "@/lib/motion-tokens";

type Stage = "loading" | "morph" | "travel" | "done";

export function Preloader() {
  const prefersReduced = useReducedMotion();
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<Stage>("loading");
  const [travelDelta, setTravelDelta] = useState({ x: 0, y: 0, scale: 0.35 });
  const logoRef = useRef<HTMLDivElement>(null);
  const completedRef = useRef(false);

  const finishPreloader = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setStage("done");
    window.dispatchEvent(new CustomEvent("zerokhann:preloader-done"));
  }, []);

  const triggerTravel = useCallback(() => {
    if (completedRef.current) return;
    if (prefersReduced) {
      finishPreloader();
      return;
    }

    const headerTarget = document.querySelector<HTMLElement>(
      '[data-header-logo="true"]',
    );
    const sourceEl = logoRef.current;

    if (headerTarget && sourceEl) {
      const targetRect = headerTarget.getBoundingClientRect();
      const sourceRect = sourceEl.getBoundingClientRect();
      const dx =
        targetRect.left +
        targetRect.width / 2 -
        (sourceRect.left + sourceRect.width / 2);
      const dy =
        targetRect.top +
        targetRect.height / 2 -
        (sourceRect.top + sourceRect.height / 2);
      const scale = Math.max(
        0.22,
        Math.min(0.6, targetRect.width / Math.max(1, sourceRect.width)),
      );
      setTravelDelta({ x: dx, y: dy, scale });
    }

    setStage("travel");
    window.setTimeout(finishPreloader, 720);
  }, [finishPreloader, prefersReduced]);

  useEffect(() => {
    if (prefersReduced) {
      const id = window.setTimeout(finishPreloader, 240);
      return () => window.clearTimeout(id);
    }

    let rafId = 0;
    let current = 0;
    let target = 30;
    let fontsReady = false;
    let windowLoaded = document.readyState === "complete";

    const updateTarget = () => {
      if (fontsReady && windowLoaded) target = 100;
      else if (fontsReady || windowLoaded) target = 72;
    };

    document.fonts?.ready.then(() => {
      fontsReady = true;
      updateTarget();
    });

    const onLoad = () => {
      windowLoaded = true;
      updateTarget();
    };
    if (!windowLoaded) {
      window.addEventListener("load", onLoad, { once: true });
    }

    const isMobileViewport = window.innerWidth < 768;
    const safetyTimer = window.setTimeout(
      () => {
        fontsReady = true;
        windowLoaded = true;
        target = 100;
      },
      isMobileViewport ? 650 : 1000,
    );

    let morphTimer: number | undefined;

    const tick = () => {
      current += (target - current) * 0.14;
      if (target === 100 && current >= 99.1) {
        setProgress(100);
        setStage("morph");
        morphTimer = window.setTimeout(triggerTravel, 1000);
        return;
      }
      setProgress(Math.round(current));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(safetyTimer);
      if (morphTimer) window.clearTimeout(morphTimer);
      window.removeEventListener("load", onLoad);
    };
  }, [finishPreloader, prefersReduced, triggerTravel]);

  useEffect(() => {
    if (stage === "done") return;
    const onSkip = () => finishPreloader();
    window.addEventListener("keydown", onSkip, { once: true });
    return () => window.removeEventListener("keydown", onSkip);
  }, [finishPreloader, stage]);

  const isMorphed = stage === "morph" || stage === "travel";

  return (
    <AnimatePresence>
      {stage !== "done" && (
        <motion.div
          key="zk-preloader-light"
          onClick={finishPreloader}
          role="status"
          aria-label="Loading XEROKHANN"
          initial={{ opacity: 1, y: 0 }}
          exit={
            prefersReduced
              ? { opacity: 0, transition: { duration: 0.35 } }
              : {
                  y: "-100%",
                  transition: { duration: 0.78, ease: CURTAIN_EASE },
                }
          }
          className="fixed inset-0 z-[100] flex cursor-pointer flex-col justify-between overflow-hidden bg-[#F8FAFC] px-6 py-8 text-[#0F172A] sm:px-12 sm:py-10"
        >
          <div
            aria-hidden="true"
            className="bg-noise pointer-events-none absolute inset-0 opacity-70"
          />

          <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-slate-500">
            <span>XEROKHANN // VERIFIED STORE</span>
            <span>Click or press any key to skip</span>
          </div>

          <div className="relative z-10 flex flex-col items-center justify-center">
            {!isMorphed ? (
              <motion.div
                key="zero-ring-light"
                animate={{
                  scale: [1, 1 + (progress / 100) * 0.05, 1],
                }}
                transition={{
                  duration: 1.4,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative flex h-44 w-44 items-center justify-center sm:h-52 sm:w-52"
              >
                <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="rgba(15,23,42,0.08)"
                    strokeWidth="2.5"
                  />
                  <motion.circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 52}
                    strokeDashoffset={
                      2 * Math.PI * 52 * (1 - progress / 100)
                    }
                  />
                </svg>

                <span className="absolute font-display text-4xl font-bold tabular-nums tracking-tight text-[#0F172A] sm:text-5xl">
                  {String(progress).padStart(2, "0")}
                </span>
              </motion.div>
            ) : (
              <motion.div
                ref={logoRef}
                key="wordmark-build-light"
                initial={{ scale: 0.92, opacity: 0.9 }}
                animate={
                  stage === "travel"
                    ? {
                        x: travelDelta.x,
                        y: travelDelta.y,
                        scale: travelDelta.scale,
                        opacity: 0.15,
                      }
                    : { x: 0, y: 0, scale: 1, opacity: 1 }
                }
                transition={{
                  duration: stage === "travel" ? 0.68 : 0.45,
                  ease: CURTAIN_EASE,
                }}
                className="relative flex items-center gap-3 sm:gap-4"
              >
                <svg viewBox="0 0 42 36" className="h-8 w-auto shrink-0 sm:h-12" fill="none">
                  <rect x="2" y="4" width="6" height="28" rx="3" fill="#4F46E5" />
                  <motion.circle
                    cx="25"
                    cy="18"
                    r="11"
                    stroke="#4F46E5"
                    strokeWidth="3.2"
                    initial={{ pathLength: 0.4 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.45, ease: REVEAL_EASE }}
                  />
                </svg>

                <div className="relative max-w-[72vw] sm:max-w-none">
                  <motion.svg
                    viewBox="0 0 520 72"
                    className="h-8 w-auto max-w-full overflow-visible sm:h-13"
                    fill="none"
                  >
                    <motion.text
                      x="6"
                      y="52"
                      fontFamily="var(--font-display), sans-serif"
                      fontSize="44"
                      fontWeight="800"
                      letterSpacing="-1.5"
                      stroke="#0F172A"
                      strokeWidth="1.2"
                      initial={{ strokeDasharray: 500, strokeDashoffset: 500, fill: "rgba(15,23,42,0)" }}
                      animate={{
                        strokeDashoffset: 0,
                        fill: "rgba(15,23,42,1)",
                      }}
                      transition={{
                        strokeDashoffset: { duration: 0.55, ease: REVEAL_EASE },
                        fill: { duration: 0.35, delay: 0.35 },
                      }}
                    >
                      XER0KHANN
                    </motion.text>
                  </motion.svg>

                  <motion.div
                    aria-hidden="true"
                    initial={{ x: "-120%" }}
                    animate={{ x: "140%" }}
                    transition={{ duration: 0.55, delay: 0.5, ease: "easeInOut" }}
                    className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-indigo-400/40 to-transparent"
                  />
                </div>
              </motion.div>
            )}
          </div>

          <div className="relative z-10 flex items-center justify-between font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
            <span>PKR WALLET &amp; DIGITAL PLANS</span>
            <span className="font-bold text-primary">{progress}%</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
