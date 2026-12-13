"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ShieldCheck, Sparkles, Wallet, Zap } from "lucide-react";

const BADGES = [
  { label: "PKR Wallet Instant Checkout", icon: Wallet },
  { label: "Real Per-Plan Warranty", icon: ShieldCheck },
  { label: "EasyPaisa · SadaPay · Binance USDT", icon: Sparkles },
  { label: "Atomic Slot Reservation", icon: Zap },
  { label: "Numbered PDF Invoices", icon: ShieldCheck },
  { label: "24h Ticket & WhatsApp Help", icon: Zap },
];

export function TrustMarquee() {
  const prefersReduced = useReducedMotion();

  return (
    <div className="relative overflow-hidden border-y border-slate-200 bg-white py-4">
      <motion.div
        className="flex w-max items-center gap-8"
        animate={prefersReduced ? undefined : { x: ["0%", "-50%"] }}
        transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
        whileHover={prefersReduced ? undefined : { transition: { duration: 60 } }}
      >
        {[...BADGES, ...BADGES].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={`${item.label}-${idx}`}
              className="flex items-center gap-2.5 whitespace-nowrap px-2 font-mono text-xs uppercase tracking-[0.16em] text-slate-600"
            >
              <Icon className="h-3.5 w-3.5 text-primary" />
              <span>{item.label}</span>
              <span className="ml-6 text-slate-300">{"//"}</span>
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
