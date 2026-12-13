"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useReducedMotion, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { TextReveal } from "@/components/motion/TextReveal";
import { MagneticButton } from "@/components/motion/MagneticButton";
import { REVEAL_EASE } from "@/lib/motion-tokens";

const HeroCanvas = dynamic(() => import("@/components/three/HeroCanvas"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(circle_at_70%_35%,rgba(79,70,229,0.1),transparent_55%)]"
    />
  ),
});

const TRUST_POINTS = [
  "Verified Plans",
  "Secure PKR Payments",
  "Per-Plan Warranty",
  "Fast Processing",
  "Dedicated Support",
];

const CATEGORY_CHIPS = [
  "AI Tools",
  "Design & Creative",
  "Streaming",
  "VPN & Security",
  "Software & APIs",
];

export function Hero() {
  const prefersReduced = useReducedMotion();
  const [cursorGlow, setCursorGlow] = useState({ x: 50, y: 40 });
  const parallaxX = useSpring(0, { stiffness: 120, damping: 24 });
  const parallaxY = useSpring(0, { stiffness: 120, damping: 24 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    parallaxX.set(((e.clientX - rect.left) / rect.width - 0.5) * 18);
    parallaxY.set(((e.clientY - rect.top) / rect.height - 0.5) * 12);
    setCursorGlow({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <section
      onMouseMove={handleMouseMove}
      className="relative flex min-h-[88svh] items-center overflow-hidden bg-[#F8FAFC] bg-noise pt-28 pb-10 sm:min-h-[94svh] sm:pt-32 sm:pb-16"
    >
      {/* Pastel soft glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(640px circle at ${cursorGlow.x}% ${cursorGlow.y}%, rgba(79,70,229,0.09), transparent 60%)`,
        }}
      />

      {!prefersReduced && (
        <div className="hidden md:block">
          <HeroCanvas />
        </div>
      )}

      <motion.div
        style={prefersReduced ? undefined : { x: parallaxX, y: parallaxY }}
        className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10"
      >
        <div className="max-w-4xl">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: REVEAL_EASE, delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-white/90 px-4 py-1.5 shadow-xs backdrop-blur-md"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-primary" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-700">
              VERIFIED PKR WALLET STORE
            </span>
          </motion.div>

          <h1 className="font-display text-[2.2rem] font-bold leading-[0.98] tracking-[-0.04em] text-[#0F172A] sm:text-6xl lg:text-[5rem]">
            <TextReveal
              lines={["PREMIUM DIGITAL", "PLANS WITHOUT", "PREMIUM PRICES"]}
              immediate
              delay={0.18}
              lineClassName="pb-1"
            />
          </h1>

          <motion.div
            initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.75, ease: REVEAL_EASE, delay: 0.55 }}
            className="mt-3 h-1.5 w-48 origin-left rounded-full bg-primary"
          />

          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: REVEAL_EASE, delay: 0.45 }}
            className="mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg"
          >
            Top up your PKR wallet via EasyPaisa, SadaPay, Bank, or Binance
            USDT and unlock verified AI tools, streaming, music, design, and VPN
            subscriptions with real per-plan warranty.
          </motion.p>

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: REVEAL_EASE, delay: 0.55 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <MagneticButton>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-primary-foreground shadow-lg shadow-indigo-500/20 transition-transform hover:scale-[1.03] active:scale-[0.97]"
              >
                Explore Categories
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </MagneticButton>

            <MagneticButton>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-semibold uppercase tracking-wider text-slate-800 shadow-xs transition-colors hover:border-primary hover:text-primary"
              >
                Browse Live Catalog
              </Link>
            </MagneticButton>
          </motion.div>

          {/* Trust Points */}
          <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
            {TRUST_POINTS.map((pt) => (
              <span
                key={pt}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                {pt}
              </span>
            ))}
          </div>

          {/* Category Chips */}
          <div className="mt-6 flex flex-wrap gap-2">
            {CATEGORY_CHIPS.map((chip) => (
              <Link
                key={chip}
                href={`/products?category=${encodeURIComponent(chip.split(" ")[0])}`}
                className="rounded-full border border-indigo-100 bg-indigo-50/80 px-3.5 py-1.5 font-mono text-[11px] font-semibold text-primary transition-colors hover:bg-indigo-100"
              >
                {chip}
              </Link>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.85 }}
          className="mt-14 flex items-center justify-between border-t border-slate-200 pt-5"
        >
          <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce text-primary" />
            Scroll to explore plans
          </span>
          <span className="hidden font-mono text-xs uppercase tracking-[0.2em] text-slate-500 sm:inline">
            PKR WALLET {"//"} INSTANT VAULT
          </span>
        </motion.div>
      </motion.div>
    </section>
  );
}
