"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

const STORAGE_KEY = "zk_cookie_consent_v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => {
      if (!window.localStorage.getItem(STORAGE_KEY)) {
        setVisible(true);
      }
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);

  const accept = (choice: "essential" | "all") => {
    window.localStorage.setItem(STORAGE_KEY, choice);
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          className="fixed bottom-4 left-4 z-40 max-w-sm rounded-2xl border border-slate-200 bg-white/95 p-4 text-xs shadow-xl backdrop-blur-xl"
        >
          <p className="leading-relaxed text-slate-600">
            We use essential cookies for authentication and session security.{" "}
            <Link href="/privacy" className="font-semibold text-primary underline">
              Privacy Policy
            </Link>
            .
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={() => accept("essential")}
              className="rounded-full border border-slate-200 px-3.5 py-1.5 font-mono text-[11px] text-slate-700 hover:border-primary"
            >
              Essential Only
            </button>
            <button
              type="button"
              onClick={() => accept("all")}
              className="rounded-full bg-primary px-3.5 py-1.5 font-mono text-[11px] font-bold text-primary-foreground"
            >
              Accept All
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
