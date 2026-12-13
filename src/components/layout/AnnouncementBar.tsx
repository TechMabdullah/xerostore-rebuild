"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ShieldCheck, X } from "lucide-react";

interface AnnouncementBarProps {
  id?: string;
  message?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function AnnouncementBar({
  id = "zk-launch-2026",
  message = "Verified Store — Instant PKR Wallet & Binance USDT Plans",
  ctaLabel = "Explore Categories",
  ctaHref = "/categories",
}: AnnouncementBarProps) {
  const storageKey = `zk_announcement_dismissed_${id}`;
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const saved = window.localStorage.getItem(storageKey);
      setDismissed(saved === "1");
    });
    return () => window.cancelAnimationFrame(raf);
  }, [storageKey]);

  const handleDismiss = () => {
    window.localStorage.setItem(storageKey, "1");
    setDismissed(true);
  };

  return (
    <AnimatePresence>
      {!dismissed && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.76, 0, 0.24, 1] }}
          className="relative z-[60] overflow-hidden border-b border-indigo-100 bg-indigo-50/90 text-slate-900"
        >
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-10">
            <div className="flex flex-1 items-center justify-center gap-2 text-center">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="font-medium text-slate-700">{message}</span>
              {ctaLabel && ctaHref && (
                <Link
                  href={ctaHref}
                  className="inline-flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-wider text-primary hover:underline"
                >
                  {ctaLabel}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>

            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss announcement"
              className="rounded-full p-1 text-slate-500 transition-colors hover:bg-indigo-100 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
