"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function CTA() {
  return (
    <section className="relative border-t border-slate-200 bg-[#F8FAFC] py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="relative overflow-hidden rounded-3xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-amber-50/70 px-8 py-14 text-center shadow-sm sm:px-16 sm:py-20">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            READY IN MINUTES
          </span>
          <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Top up your PKR wallet once, unlock plans instantly.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">
            Deposit via EasyPaisa, SadaPay, Bank, or Binance Pay (1137394967)
            and enjoy instant wallet checkout with per-plan warranty.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <MagneticButton>
              <Link
                href="/account/wallet"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-sm font-bold uppercase tracking-wider text-primary-foreground shadow-lg shadow-indigo-500/20 transition-transform hover:scale-[1.03]"
              >
                Add Funds Now
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </MagneticButton>

            <MagneticButton>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-white px-8 py-4 text-sm font-semibold uppercase tracking-wider text-slate-800 transition-colors hover:border-primary hover:text-primary"
              >
                Browse All Plans
              </Link>
            </MagneticButton>
          </div>
        </div>
      </div>
    </section>
  );
}
