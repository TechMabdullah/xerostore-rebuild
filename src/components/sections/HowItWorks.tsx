"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CheckCircle2, KeyRound, MousePointerClick, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const STEPS = [
  {
    index: "01",
    title: "Top Up PKR Wallet",
    description:
      "Add funds via EasyPaisa, SadaPay, NayaPay, Bank IBFT, or Binance Pay ID / TRC20. Verified deposits credit your append-only PKR ledger.",
    icon: Wallet,
  },
  {
    index: "02",
    title: "Choose Brand & Duration",
    description:
      "Pick 1, 3, 6, or 12 months—full account, shared slot, own-email activation, or API key—with transparent warranty shown upfront.",
    icon: MousePointerClick,
  },
  {
    index: "03",
    title: "Instant Vault Delivery",
    description:
      "Checkout debits your wallet atomically. Credentials unlock in Orders & Vault with live countdowns, PDF invoices, and 1-click replacements.",
    icon: KeyRound,
  },
];

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top 65%",
        end: "bottom 40%",
        onUpdate: (self) => {
          const idx = Math.min(
            STEPS.length - 1,
            Math.floor(self.progress * STEPS.length),
          );
          setActiveStep(idx);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      className="band-blue relative border-t border-slate-200 py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            01 / HOW IT WORKS
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Top up, choose, get delivered in minutes.
          </h2>
        </div>

        <div className="mt-10 h-[3px] w-full overflow-hidden rounded-full bg-indigo-100">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${((activeStep + 1) / STEPS.length) * 100}%` }}
          />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = idx === activeStep;
            return (
              <div
                key={step.index}
                onMouseEnter={() => setActiveStep(idx)}
                className={cn(
                  "rounded-2xl border bg-white p-8 transition-all duration-300",
                  isActive
                    ? "border-primary shadow-lg shadow-indigo-500/10"
                    : "border-slate-200 shadow-xs",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-primary">
                    {step.index}
                  </span>
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border transition-colors",
                      isActive
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-slate-200 bg-slate-50 text-slate-700",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                </div>

                <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>

                <div className="mt-6 flex items-center gap-2 font-mono text-[11px] font-semibold text-primary">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{isActive ? "Active Step" : "Verified Flow"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
