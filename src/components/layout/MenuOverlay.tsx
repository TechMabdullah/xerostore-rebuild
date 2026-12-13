"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Globe } from "lucide-react";
import siteContent from "@/content/site-content.json";
import { CURTAIN_EASE, REVEAL_EASE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

interface MenuOverlayProps {
  open: boolean;
  onClose: () => void;
  pathname: string;
}

const MENU_LINKS = [
  {
    label: "Categories",
    href: "/categories",
    previewLabel: "AI Tools, Streaming, Music, Design, VPN & Software",
    accent: "rgba(79, 70, 229, 0.12)",
  },
  {
    label: "Live Catalog",
    href: "/products",
    previewLabel: "Browse verified digital plans, durations & live stock",
    accent: "rgba(14, 165, 233, 0.12)",
  },
  {
    label: "Compare Plans",
    href: "/compare",
    previewLabel: "Shared slots vs Private accounts vs Own-email activations",
    accent: "rgba(16, 185, 129, 0.12)",
  },
  {
    label: "Client Vault",
    href: "/account",
    previewLabel: "PKR Wallet, Subscriptions, Orders, Invoices & Support",
    accent: "rgba(245, 158, 11, 0.12)",
  },
  {
    label: "Support & FAQ",
    href: "/contact",
    previewLabel: "Tickets, warranty replacements & WhatsApp help",
    accent: "rgba(99, 102, 241, 0.12)",
  },
];

export function MenuOverlay({ open, onClose, pathname }: MenuOverlayProps) {
  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [localTime, setLocalTime] = useState("");
  const [lang, setLang] = useState<"EN" | "UR">("EN");

  useEffect(() => {
    if (!open) return;
    const updateClock = () => {
      setLocalTime(
        new Intl.DateTimeFormat("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        }).format(new Date()),
      );
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";

    const focusables = dialogRef.current?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    focusables?.[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key === "Tab" && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const toggleLang = () => {
    const next = lang === "EN" ? "UR" : "EN";
    setLang(next);
    document.documentElement.dir = next === "UR" ? "rtl" : "ltr";
  };

  const activeAccent =
    hoveredIdx !== null
      ? MENU_LINKS[hoveredIdx]?.accent
      : "rgba(79, 70, 229, 0.08)";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Full screen navigation"
          initial={prefersReduced ? { opacity: 0 } : { y: "-100%" }}
          animate={prefersReduced ? { opacity: 1 } : { y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { y: "-100%" }}
          transition={{ duration: 0.65, ease: CURTAIN_EASE }}
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#F8FAFC] px-6 pb-8 pt-28 text-[#0F172A] sm:px-12"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{
              background: `radial-gradient(circle at 75% 40%, ${activeAccent}, transparent 55%)`,
            }}
          />

          <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-slate-500">
                Navigation
              </span>
              <nav className="mt-4 flex flex-col">
                {MENU_LINKS.map((item, idx) => {
                  const active = pathname === item.href;
                  const dimmed = hoveredIdx !== null && hoveredIdx !== idx;
                  return (
                    <div key={item.href} className="overflow-hidden">
                      <motion.div
                        initial={
                          prefersReduced
                            ? { opacity: 0 }
                            : { y: "100%", opacity: 0 }
                        }
                        animate={{ y: 0, opacity: 1 }}
                        transition={{
                          duration: 0.55,
                          ease: REVEAL_EASE,
                          delay: 0.1 + idx * 0.05,
                        }}
                      >
                        <Link
                          href={item.href}
                          onClick={onClose}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                          className={cn(
                            "group flex items-baseline justify-between border-b border-slate-200 py-3.5 font-display text-3xl font-bold tracking-tight transition-all duration-300 sm:text-5xl",
                            active ? "text-primary" : "text-slate-900",
                            dimmed && "opacity-35",
                          )}
                        >
                          <span>{item.label}</span>
                          <span className="font-mono text-xs font-normal text-slate-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary">
                            0{idx + 1}
                          </span>
                        </Link>
                      </motion.div>
                    </div>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-col justify-between gap-6 lg:col-span-4 lg:pt-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">
                  {hoveredIdx !== null
                    ? MENU_LINKS[hoveredIdx]?.label
                    : "XEROKHANN STORE"}
                </span>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {hoveredIdx !== null
                    ? MENU_LINKS[hoveredIdx]?.previewLabel
                    : "PKR wallet-based marketplace for verified digital plans and keys."}
                </p>
                <Link
                  href="/contact"
                  onClick={onClose}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-primary-foreground"
                >
                  Order Help &amp; Support
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 font-mono text-xs text-slate-700 hover:border-primary"
                >
                  <Globe className="h-3.5 w-3.5 text-primary" />
                  {lang}
                </button>

                {localTime && (
                  <span className="rounded-full border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-500">
                    LOCAL {localTime}
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-auto mt-8 flex w-full max-w-6xl flex-col items-start justify-between gap-4 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
            <a
              href={`mailto:${siteContent.brand.email}`}
              className="inline-flex items-center gap-1 text-sm font-medium text-slate-800 hover:text-primary"
            >
              {siteContent.brand.email}
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
            <div className="flex gap-6 font-mono text-xs text-slate-500">
              <Link href="/warranty-policy" onClick={onClose} className="hover:text-slate-900">
                Warranty Policy
              </Link>
              <Link href="/terms" onClick={onClose} className="hover:text-slate-900">
                Terms
              </Link>
              <Link href="/privacy" onClick={onClose} className="hover:text-slate-900">
                Privacy
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
