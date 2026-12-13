"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";
import { CURTAIN_EASE, REVEAL_EASE } from "@/lib/motion-tokens";

export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.38, ease: REVEAL_EASE }}
      >
        {/* Subtle top wipe bar on route transition */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.55, ease: CURTAIN_EASE }}
          className="pointer-events-none fixed inset-0 z-[70] origin-top bg-[#09090C]/60"
        />
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
