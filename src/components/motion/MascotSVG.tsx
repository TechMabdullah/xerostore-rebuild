"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import type { MascotState } from "@/lib/clerk-errors";
import { MASCOT_COVER_EYES_ON_MASKED_PASSWORD } from "@/lib/motion-tokens";

interface MascotSVGProps {
  state?: MascotState;
  emailLength?: number;
  className?: string;
}

/**
 * Light-pastel doodle character with deep-navy outline for XEROKHANN.
 */
export function MascotSVG({
  state = "idle",
  emailLength = 0,
  className = "w-52 h-52 sm:w-64 sm:h-64",
}: MascotSVGProps) {
  const prefersReduced = useReducedMotion();
  const [blinking, setBlinking] = useState(false);

  const pupilX = useSpring(0, { stiffness: 260, damping: 24 });
  const pupilY = useSpring(0, { stiffness: 260, damping: 24 });

  useEffect(() => {
    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 2800;
      return window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => setBlinking(false), 140);
        timerId = scheduleBlink();
      }, delay);
    };
    let timerId = scheduleBlink();
    return () => window.clearTimeout(timerId);
  }, []);

  useEffect(() => {
    if (state !== "idle" && state !== "password_visible") return;
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 9;
      const ny = (e.clientY / window.innerHeight - 0.5) * 6;
      pupilX.set(nx);
      pupilY.set(ny);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, [pupilX, pupilY, state]);

  useEffect(() => {
    if (state === "typing_email") {
      const drift = Math.min(8, 2 + emailLength * 0.25);
      pupilX.set(drift);
      pupilY.set(2);
    } else if (state === "wrong_password") {
      pupilX.set(0);
      pupilY.set(5);
    } else if (state === "lost") {
      pupilX.set(-6);
      pupilY.set(-2);
    }
  }, [emailLength, pupilX, pupilY, state]);

  const shouldCoverEyes =
    state === "password_hidden"
      ? MASCOT_COVER_EYES_ON_MASKED_PASSWORD
      : state === "password_visible"
        ? !MASCOT_COVER_EYES_ON_MASKED_PASSWORD
        : false;

  const bodyAnimate = prefersReduced
    ? {}
    : state === "wrong_password"
      ? { x: [0, -10, 10, -8, 8, 0] }
      : state === "unknown_email"
        ? { rotate: [0, -6, 6, -4, 0] }
        : state === "success"
          ? { y: [0, -14, 0, -8, 0] }
          : state === "lost"
            ? { rotate: [-3, 3, -3] }
            : { y: [0, -3, 0] };

  const bodyTransition =
    state === "wrong_password" || state === "unknown_email" || state === "success"
      ? { duration: 0.55 }
      : { duration: 3.2, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {state === "wrong_password" && (
        <div className="mb-2 rounded-full border border-red-300 bg-red-50 px-3 py-1 font-mono text-xs font-bold text-red-600">
          !
        </div>
      )}
      {state === "unknown_email" && (
        <div className="mb-2 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-mono text-xs font-bold text-amber-700">
          ?
        </div>
      )}
      {state === "rate_limited" && (
        <div className="mb-2 rounded-full border border-slate-300 bg-slate-100 px-3 py-1 font-mono text-xs text-slate-600">
          Zzz...
        </div>
      )}

      <motion.svg
        viewBox="0 0 240 240"
        className={className}
        fill="none"
        animate={bodyAnimate}
        transition={bodyTransition}
        aria-hidden="true"
      >
        <circle cx="120" cy="128" r="92" fill="#EEF2FF" />

        <path
          d="M120 44 L120 24"
          stroke="#0F172A"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="120" cy="20" r="7" fill="#4F46E5" stroke="#0F172A" strokeWidth="2.5" />

        {/* Pastel Indigo Head/Body with Navy Outline */}
        <rect
          x="44"
          y="46"
          width="152"
          height="148"
          rx="58"
          fill="#E0E7FF"
          stroke="#0F172A"
          strokeWidth="4"
        />

        {/* Cool White Visor */}
        <rect
          x="62"
          y="74"
          width="116"
          height="62"
          rx="26"
          fill="#FFFFFF"
          stroke="#0F172A"
          strokeWidth="3"
        />

        {state === "rate_limited" ? (
          <>
            <path d="M82 106 Q94 112 106 106" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M134 106 Q146 112 158 106" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : blinking ? (
          <>
            <line x1="82" y1="105" x2="106" y2="105" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
            <line x1="134" y1="105" x2="158" y2="105" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="94" cy="105" r="12" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2" />
            <circle cx="146" cy="105" r="12" fill="#F1F5F9" stroke="#0F172A" strokeWidth="2" />
            {state === "thinking" && !prefersReduced ? (
              <motion.g
                animate={{ rotate: 360 }}
                transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
                style={{ originX: "94px", originY: "105px" }}
              >
                <circle cx="98" cy="105" r="5" fill="#4F46E5" />
                <circle cx="150" cy="105" r="5" fill="#4F46E5" />
              </motion.g>
            ) : (
              <>
                <motion.circle
                  cx="94"
                  cy="105"
                  r="5.5"
                  fill="#0F172A"
                  style={{ x: pupilX, y: pupilY }}
                />
                <motion.circle
                  cx="146"
                  cy="105"
                  r="5.5"
                  fill="#0F172A"
                  style={{ x: pupilX, y: pupilY }}
                />
              </>
            )}
          </>
        )}

        {/* Mouth */}
        {state === "success" ? (
          <path d="M96 154 Q120 176 144 154" stroke="#4F46E5" strokeWidth="4.5" strokeLinecap="round" />
        ) : state === "wrong_password" ? (
          <path d="M98 164 Q120 148 142 164" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
        ) : state === "unknown_email" ? (
          <path d="M102 158 Q114 152 124 158 T140 156" stroke="#D97706" strokeWidth="3.5" strokeLinecap="round" />
        ) : (
          <path d="M102 156 Q120 166 138 156" stroke="#0F172A" strokeWidth="3.5" strokeLinecap="round" />
        )}

        {/* Pastel Amber/Indigo Hands */}
        <motion.g
          initial={false}
          animate={{
            y: shouldCoverEyes ? -68 : 12,
            opacity: shouldCoverEyes ? 1 : 0.92,
          }}
          transition={{ type: "spring", stiffness: 320, damping: 24 }}
        >
          <rect
            x="66"
            y="162"
            width="38"
            height="30"
            rx="14"
            fill="#FDE68A"
            stroke="#0F172A"
            strokeWidth="3"
          />
          <rect
            x="136"
            y="162"
            width="38"
            height="30"
            rx="14"
            fill="#FDE68A"
            stroke="#0F172A"
            strokeWidth="3"
          />
        </motion.g>
      </motion.svg>
    </div>
  );
}
