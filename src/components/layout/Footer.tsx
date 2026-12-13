"use client";

import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import siteContent from "@/content/site-content.json";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function Footer() {
  const { scrollYProgress } = useScroll();
  const pathLength = useTransform(scrollYProgress, [0, 1], [0, 1]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="relative border-t border-slate-200 bg-[#F1F5F9] pt-16 pb-24 text-slate-900 md:pt-20 md:pb-10">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-12 pb-16 md:grid-cols-12">
          <div className="md:col-span-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              PKR Wallet &amp; Binance USDT
            </span>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-slate-600">
              XEROKHANN — PKR wallet-based marketplace for verified AI,
              streaming, music, design, VPN, and software plans.
            </p>
            <p className="mt-4 max-w-sm font-mono text-[11px] leading-relaxed text-slate-500">
              Disclaimer: All third-party brand and product names (including
              Gemini, Claude, ChatGPT, YouTube, Spotify, Crunchyroll) are
              trademarks of their respective owners. XEROKHANN is an independent
              reseller and is not affiliated with the brands listed.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-7">
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
                Store
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                <li><Link href="/categories" className="hover:text-primary">Categories</Link></li>
                <li><Link href="/products" className="hover:text-primary">Live Catalog</Link></li>
                <li><Link href="/compare" className="hover:text-primary">Compare Plans</Link></li>
                <li><Link href="/#faq" className="hover:text-primary">FAQ</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
                Client Vault
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                <li><Link href="/account" className="hover:text-primary">Dashboard</Link></li>
                <li><Link href="/account/wallet" className="hover:text-primary">Wallet &amp; Deposits</Link></li>
                <li><Link href="/account/plans" className="hover:text-primary">Subscriptions</Link></li>
                <li><Link href="/account/tickets" className="hover:text-primary">Support Tickets</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
                Legal
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-slate-700">
                <li><Link href="/warranty-policy" className="hover:text-primary">Warranty &amp; Refunds</Link></li>
                <li><Link href="/terms" className="hover:text-primary">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
                <li><a href={`mailto:${siteContent.brand.email}`} className="hover:text-primary">{siteContent.brand.email}</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-y border-slate-200 py-10">
          <div className="font-display text-[13vw] font-bold leading-[0.88] tracking-[-0.05em] text-slate-900 sm:text-[10vw] lg:text-[8.5rem]">
            XER<span className="text-primary">0</span>KHANN
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-slate-500">
            &copy; 2026 {siteContent.footer.copyright}
          </p>

          <MagneticButton>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="relative inline-flex items-center gap-2.5 rounded-full border border-slate-300 bg-white px-4 py-2 font-mono text-xs uppercase tracking-wider text-slate-800 shadow-xs transition-colors hover:border-primary hover:text-primary"
            >
              <span>Back to top</span>
              <span className="relative flex h-6 w-6 items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 h-6 w-6 -rotate-90"
                  fill="none"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="rgba(15,23,42,0.12)"
                    strokeWidth="2"
                  />
                  <motion.circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="#4F46E5"
                    strokeWidth="2"
                    style={{ pathLength }}
                  />
                </svg>
                <ArrowUp className="h-3 w-3" />
              </span>
            </button>
          </MagneticButton>
        </div>
      </div>
    </footer>
  );
}
