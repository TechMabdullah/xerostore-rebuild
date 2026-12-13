"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Home, Package, ShoppingBag, User, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/products", label: "Catalog", icon: ShoppingBag },
  { href: "/account/wallet", label: "Wallet", icon: Wallet },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account", label: "Account", icon: User },
];

export function MobileBottomBar() {
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY > 180 && currentY > lastY + 8) {
        setHidden(true);
      } else if (currentY < lastY - 8 || currentY < 80) {
        setHidden(false);
      }
      lastY = currentY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Hide on admin & auth pages
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/sign-in") ||
    pathname.startsWith("/sign-up") ||
    pathname.startsWith("/verify-otp")
  ) {
    return null;
  }

  return (
    <motion.nav
      aria-label="Mobile bottom navigation"
      initial={false}
      animate={{ y: hidden ? "110%" : "0%" }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <div className="grid grid-cols-5 px-2 py-1.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active =
            tab.href === "/"
              ? pathname === "/"
              : pathname === tab.href ||
                (tab.href !== "/account" && pathname.startsWith(tab.href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              onClick={() => {
                if ("vibrate" in navigator) navigator.vibrate?.(10);
              }}
              className={cn(
                "relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-semibold transition-colors",
                active ? "text-primary" : "text-slate-500",
              )}
            >
              {active && (
                <motion.span
                  layoutId="mobile-tab-pill"
                  className="absolute inset-x-2 inset-y-1 -z-10 rounded-xl bg-indigo-50"
                />
              )}
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </motion.nav>
  );
}
