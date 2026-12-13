"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useScroll } from "framer-motion";
import { Plus, Search, ShoppingBag, Wallet } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { AnnouncementBar } from "@/components/layout/AnnouncementBar";
import { CommandPalette } from "@/components/layout/CommandPalette";
import { MenuOverlay } from "@/components/layout/MenuOverlay";
import {
  ProfileDropdown,
  type ProfileState,
} from "@/components/layout/ProfileDropdown";
import { AddFundsModal } from "@/components/wallet/AddFundsModal";
import { REVEAL_EASE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

const DEFAULT_PROFILE: ProfileState = {
  signedIn: false,
  notifications: [],
};

export function Navbar({
  profile = DEFAULT_PROFILE,
  walletBalancePkr = 0,
}: {
  profile?: ProfileState;
  walletBalancePkr?: number;
}) {
  const pathname = usePathname();
  const { scrollYProgress } = useScroll();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [addFundsOpen, setAddFundsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [topShimmer, setTopShimmer] = useState(false);

  useEffect(() => {
    let wasScrolled = window.scrollY > 40;

    const onScroll = () => {
      const currentY = window.scrollY;
      const isNowScrolled = currentY > 32;
      setScrolled(isNowScrolled);

      if (wasScrolled && currentY <= 8) {
        setTopShimmer(true);
        window.setTimeout(() => setTopShimmer(false), 750);
      }
      wasScrolled = isNowScrolled;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50">
        <AnnouncementBar
          message="Verified Store — Instant PKR Wallet & Binance USDT Plans"
          ctaLabel="Explore Categories"
          ctaHref="/categories"
        />

        <motion.header
          initial={false}
          animate={{ y: 0 }}
          transition={{ duration: 0.35, ease: REVEAL_EASE }}
          className={cn(
            "transition-all duration-300",
            scrolled && !menuOpen ? "px-3 pt-2 sm:px-8 sm:pt-3" : "px-0 pt-0",
          )}
        >
          <div
            className={cn(
              "relative mx-auto flex items-center justify-between transition-all duration-300",
              scrolled && !menuOpen
                ? "h-14 max-w-6xl rounded-full border border-slate-200/90 bg-white/90 px-3 shadow-[0_12px_36px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:px-5"
                : "h-16 max-w-7xl px-3 sm:h-20 sm:px-10",
            )}
          >
          {/* LEFT: Profile & Notifications */}
          <div className="relative z-50 flex flex-1 items-center justify-start">
            <ProfileDropdown profile={profile} />
          </div>

          {/* CENTER: Logo */}
          <Link
            href="/"
            data-header-logo="true"
            onClick={() => setMenuOpen(false)}
            className="relative z-50 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
          >
            <Logo size={scrolled ? "sm" : "md"} shimmer={topShimmer} />
          </Link>

          {/* RIGHT: Search, PKR Wallet Pill + Add Funds, Cart, Menu */}
          <div className="relative z-50 flex flex-1 items-center justify-end gap-1.5 sm:gap-2">
            <div className="hidden items-center gap-1 rounded-full border border-slate-200 bg-white/90 p-1 shadow-xs sm:inline-flex">
              <Link
                href="/account/wallet"
                className="inline-flex items-center gap-1.5 px-2.5 font-mono text-[11px] font-bold tabular-nums text-slate-900 hover:text-primary"
              >
                <Wallet className="h-3.5 w-3.5 text-primary" />
                <span>Rs {walletBalancePkr.toLocaleString()}</span>
              </Link>
              <button
                type="button"
                onClick={() => setAddFundsOpen(true)}
                className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-primary-foreground transition-transform hover:scale-105"
              >
                <Plus className="h-3 w-3" />
                Add Funds
              </button>
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search (Ctrl+K)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 shadow-xs transition-colors hover:border-primary/50 hover:text-slate-900"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            <Link
              href="/checkout"
              aria-label="Checkout cart"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-600 shadow-xs transition-colors hover:border-primary/50 hover:text-slate-900"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white/90 text-slate-900 shadow-xs transition-colors hover:border-primary/50"
            >
              <span
                className={cn(
                  "block h-[1.5px] w-4 bg-current transition-transform duration-300",
                  menuOpen && "translate-y-[4.5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "block h-[1.5px] w-4 bg-current transition-transform duration-300",
                  menuOpen && "-translate-y-[4.5px] -rotate-45",
                )}
              />
            </button>
          </div>

          {!menuOpen && (
            <motion.div
              aria-hidden="true"
              style={{ scaleX: scrollYProgress }}
              className={cn(
                "pointer-events-none absolute bottom-0 left-4 right-4 h-[2px] origin-left bg-primary",
                !scrolled && "left-0 right-0",
              )}
            />
          )}
        </div>
      </motion.header>
      </div>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />
      <AddFundsModal open={addFundsOpen} onOpenChange={setAddFundsOpen} />

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        pathname={pathname}
      />
    </>
  );
}
