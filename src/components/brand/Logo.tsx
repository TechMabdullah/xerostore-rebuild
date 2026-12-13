"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  shimmer?: boolean;
  size?: "sm" | "md" | "lg";
}

/**
 * XEROKHANN SVG mark: blue-indigo vertical bar + geometric ring ("O") + wordmark.
 */
export function Logo({ className, shimmer = false, size = "md" }: LogoProps) {
  const prefersReduced = useReducedMotion();

  const iconSize =
    size === "sm" ? "h-6 w-auto" : size === "lg" ? "h-10 w-auto" : "h-7 w-auto";

  return (
    <span className={cn("relative inline-flex items-center gap-2", className)}>
      <svg
        viewBox="0 0 42 36"
        className={cn(iconSize, "shrink-0")}
        fill="none"
        aria-hidden="true"
      >
        {/* Signature blue vertical bar */}
        <motion.rect
          x="2"
          y="4"
          width="6"
          height="28"
          rx="3"
          fill="#4F46E5"
          initial={false}
          animate={
            shimmer && !prefersReduced
              ? { opacity: [0.4, 1], scaleY: [0.6, 1] }
              : { opacity: 1, scaleY: 1 }
          }
          transition={{ duration: 0.5 }}
        />
        {/* Clean geometric Zero-ring */}
        <motion.circle
          cx="25"
          cy="18"
          r="11"
          stroke="#22D3EE"
          strokeWidth="3.2"
          strokeLinecap="round"
          initial={false}
          animate={
            shimmer && !prefersReduced
              ? { pathLength: [0.2, 1], opacity: [0.6, 1] }
              : { pathLength: 1, opacity: 1 }
          }
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
        />
      </svg>

      <span className="font-display text-lg font-bold tracking-[-0.04em] text-foreground sm:text-xl">
        XER<span className="text-secondary">0</span>KHANN
      </span>
    </span>
  );
}
