"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  ChevronDown,
  CreditCard,
  Download,
  LayoutDashboard,
  LifeBuoy,
  LogIn,
  LogOut,
  Package,
  ShieldCheck,
  User,
  UserPlus,
  Wallet,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { REVEAL_EASE } from "@/lib/motion-tokens";

export interface HeaderNotification {
  id: string;
  type: "payment_approved" | "order_delivered" | "plan_expiring" | "ticket_reply";
  title: string;
  time: string;
  href: string;
  unread?: boolean;
}

export interface ProfileState {
  signedIn: boolean;
  name?: string;
  email?: string;
  avatarUrl?: string;
  role?: "customer" | "admin";
  latestOrderStatus?: string;
  notifications?: HeaderNotification[];
  onSignOut?: () => void;
}

export function ProfileDropdown({ profile }: { profile: ProfileState }) {
  const [openMenu, setOpenMenu] = useState<"profile" | "bell" | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const onEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    document.addEventListener("mousedown", onOutsideClick);
    window.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      window.removeEventListener("keydown", onEscape);
    };
  }, []);

  const notifications = profile.notifications ?? [];
  const unreadCount = notifications.filter((n) => n.unread).length;
  const hasApprovalPulse = notifications.some(
    (n) =>
      n.unread &&
      (n.type === "payment_approved" || n.type === "order_delivered"),
  );

  return (
    <div ref={containerRef} className="relative flex items-center gap-2">
      {profile.signedIn ? (
        <>
          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === "profile" ? null : "profile"))
            }
            aria-expanded={openMenu === "profile"}
            aria-label="Account menu"
            className={cn(
              "relative inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 py-1 pl-1 pr-2.5 text-xs font-medium text-slate-900 shadow-xs transition-colors hover:border-primary/50",
              hasApprovalPulse && "ring-2 ring-primary/50 ring-offset-2 ring-offset-[#F8FAFC]",
            )}
          >
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-display text-xs font-bold text-primary">
              {profile.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatarUrl}
                  alt={profile.name || "Account avatar"}
                  className="h-full w-full object-cover"
                />
              ) : (
                (profile.name?.[0] || "X").toUpperCase()
              )}
            </span>
            <span className="hidden max-w-[90px] truncate sm:inline">
              {profile.name || "Account"}
            </span>
            {profile.latestOrderStatus && (
              <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 font-mono text-[10px] text-primary lg:inline">
                {profile.latestOrderStatus}
              </span>
            )}
            <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() =>
              setOpenMenu((prev) => (prev === "bell" ? null : "bell"))
            }
            aria-expanded={openMenu === "bell"}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white/90 text-slate-700 shadow-xs transition-colors hover:border-primary/50"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
            )}
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() =>
            setOpenMenu((prev) => (prev === "profile" ? null : "profile"))
          }
          aria-expanded={openMenu === "profile"}
          aria-label="Sign in or create account"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-900 shadow-xs transition-colors hover:border-primary/50"
        >
          <User className="h-3.5 w-3.5 text-primary" />
          <span className="hidden sm:inline">My Account</span>
          <ChevronDown className="h-3 w-3 text-slate-500" />
        </button>
      )}

      <AnimatePresence>
        {openMenu === "profile" && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: REVEAL_EASE }}
            className="absolute left-0 top-12 z-[60] w-60 rounded-2xl border border-slate-200 bg-white/95 p-2 shadow-xl backdrop-blur-xl"
          >
            {profile.signedIn ? (
              <div className="space-y-1">
                <div className="border-b border-slate-100 px-3 py-2">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {profile.name || "Customer"}
                  </p>
                  <p className="truncate font-mono text-[11px] text-slate-500">
                    {profile.email}
                  </p>
                </div>
                <DropdownLink href="/account" icon={LayoutDashboard} label="Dashboard" onClick={() => setOpenMenu(null)} />
                <DropdownLink href="/account/plans" icon={ShieldCheck} label="Subscriptions" onClick={() => setOpenMenu(null)} />
                <DropdownLink href="/account/orders" icon={Package} label="Orders & Vault" onClick={() => setOpenMenu(null)} />
                <DropdownLink href="/account/downloads" icon={Download} label="Downloads" onClick={() => setOpenMenu(null)} />
                <DropdownLink href="/account/wallet" icon={Wallet} label="Wallet & Deposits" onClick={() => setOpenMenu(null)} />
                <DropdownLink href="/account/tickets" icon={LifeBuoy} label="Support" onClick={() => setOpenMenu(null)} />
                {profile.role === "admin" && (
                  <DropdownLink href="/admin" icon={CreditCard} label="Admin Dashboard" onClick={() => setOpenMenu(null)} />
                )}
                <button
                  type="button"
                  onClick={() => {
                    setOpenMenu(null);
                    profile.onSignOut?.();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <DropdownLink href="/sign-in" icon={LogIn} label="Sign In" onClick={() => setOpenMenu(null)} />
                <DropdownLink href="/sign-up" icon={UserPlus} label="Create Account" onClick={() => setOpenMenu(null)} />
              </div>
            )}
          </motion.div>
        )}

        {openMenu === "bell" && profile.signedIn && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: REVEAL_EASE }}
            className="absolute left-0 top-12 z-[60] w-72 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-xl backdrop-blur-xl"
          >
            <div className="mb-2 flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                Notifications
              </span>
              <span className="font-mono text-[10px] font-bold text-primary">
                {unreadCount} unread
              </span>
            </div>
            {notifications.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No recent notifications.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {notifications.slice(0, 5).map((item) => (
                  <li key={item.id}>
                    <Link
                      href={item.href}
                      onClick={() => setOpenMenu(null)}
                      className="block rounded-xl px-2.5 py-2 text-xs transition-colors hover:bg-slate-50"
                    >
                      <p className="font-medium text-slate-900">{item.title}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                        {item.time}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DropdownLink({
  href,
  icon: Icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-indigo-50 hover:text-primary"
    >
      <Icon className="h-3.5 w-3.5 text-slate-400" />
      <span>{label}</span>
    </Link>
  );
}
