"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Quote } from "lucide-react";
import siteContent from "@/content/site-content.json";
import { REVEAL_EASE } from "@/lib/motion-tokens";

export function Testimonials() {
  const prefersReduced = useReducedMotion();
  const { testimonials } = siteContent;

  return (
    <section className="band-mint relative overflow-hidden border-t border-slate-200 py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          04 / VERIFIED BUYERS
        </span>
        <h2 className="mt-4 max-w-3xl font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {testimonials.heading}
        </h2>

        <motion.div
          data-cursor="drag"
          data-cursor-text="DRAG"
          drag={prefersReduced ? false : "x"}
          dragConstraints={{ left: -140, right: 0 }}
          className="mt-14 grid cursor-grab grid-cols-1 gap-6 active:cursor-grabbing md:grid-cols-3"
        >
          {testimonials.items.map((item, idx) => (
            <motion.blockquote
              key={item.author}
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.6,
                ease: REVEAL_EASE,
                delay: idx * 0.08,
              }}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
            >
              <div>
                <div className="flex items-center justify-between">
                  <Quote className="h-6 w-6 text-primary/70" />
                  <span className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase text-primary">
                    <BadgeCheck className="h-3.5 w-3.5" />
                    Verified Buyer
                  </span>
                </div>
                <p className="mt-5 text-base leading-relaxed text-slate-700">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>
              <footer className="mt-8 border-t border-slate-100 pt-4">
                <div className="font-display text-base font-bold text-slate-900">
                  {item.author}
                </div>
                <div className="font-mono text-xs text-slate-500">
                  {item.role} — {item.company}
                </div>
              </footer>
            </motion.blockquote>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
