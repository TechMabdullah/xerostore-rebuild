"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ShoppingBag, X } from "lucide-react";

interface RecentPurchase {
  title: string;
  variant: string;
}

export function RecentPurchaseToast() {
  const [purchase, setPurchase] = useState<RecentPurchase | null>(null);

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => {
      fetch("/api/recent-purchases")
        .then((r) => r.json())
        .then(
          (d: {
            ok?: boolean;
            enabled?: boolean;
            purchases?: RecentPurchase[];
          }) => {
            if (active && d.ok && d.enabled && d.purchases?.[0]) {
              setPurchase(d.purchases[0]);
            }
          },
        )
        .catch(() => {});
    }, 6000);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <AnimatePresence>
      {purchase && (
        <motion.div
          initial={{ x: -30, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -30, opacity: 0 }}
          className="fixed bottom-20 left-4 z-30 flex max-w-xs items-center gap-3 rounded-2xl border border-slate-200 bg-white/95 p-3.5 text-xs shadow-xl backdrop-blur-xl"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-primary">
            <ShoppingBag className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-bold uppercase text-primary">
              Verified Order
            </p>
            <p className="truncate font-semibold text-slate-900">
              {purchase.title}
            </p>
            <p className="truncate font-mono text-[10px] text-slate-500">
              {purchase.variant}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={() => setPurchase(null)}
            className="text-slate-400 hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
