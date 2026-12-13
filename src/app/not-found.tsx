"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { MascotSVG } from "@/components/motion/MascotSVG";
import { REVEAL_EASE } from "@/lib/motion-tokens";

export default function NotFound() {
  return (
    <section className="flex min-h-[85vh] flex-col items-center justify-center px-6 pt-24 text-center">
      <MascotSVG state="lost" className="mb-4 h-36 w-36 sm:h-44 sm:w-44" />

      <motion.span
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: REVEAL_EASE }}
        className="font-mono text-xs uppercase tracking-[0.25em] text-primary"
      >
        ERROR 404 // ROUTE NOT FOUND
      </motion.span>

      <motion.h1
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.65, ease: REVEAL_EASE, delay: 0.08 }}
        className="mt-2 font-display text-[18vw] font-bold leading-none tracking-tighter text-foreground sm:text-[9rem]"
      >
        4<span className="text-primary">0</span>4
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: REVEAL_EASE, delay: 0.18 }}
        className="mt-4 max-w-md text-sm text-muted-foreground sm:text-base"
      >
        Even Zero-Bot couldn&apos;t find that page. Head back to the store to
        browse active plans and keys.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: REVEAL_EASE, delay: 0.28 }}
        className="mt-8"
      >
        <MagneticButton>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-primary-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Return Home
          </Link>
        </MagneticButton>
      </motion.div>
    </section>
  );
}
