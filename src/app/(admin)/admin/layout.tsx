import Link from "next/link";
import {
  Boxes,
  CheckSquare,
  CreditCard,
  LayoutDashboard,
  LifeBuoy,
  Mail,
  ScrollText,
  ShieldAlert,
  Tag,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/payments", label: "Payments Queue", icon: CreditCard },
  { href: "/admin/fulfillment", label: "Fulfillment", icon: CheckSquare },
  { href: "/admin/inventory", label: "Inventory & CSV", icon: Boxes },
  { href: "/admin/opening-balances", label: "Opening Balances", icon: CreditCard },
  { href: "/admin/coupons", label: "Coupons", icon: Tag },
  { href: "/admin/tickets", label: "Tickets", icon: LifeBuoy },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
  { href: "/admin/audit-log", label: "Audit Log", icon: ScrollText },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user || user.role !== "admin") {
    return (
      <section className="mx-auto flex min-h-[75vh] max-w-xl flex-col items-center justify-center px-6 pt-28 text-center">
        <ShieldAlert className="h-12 w-12 text-destructive" />
        <h1 className="mt-4 font-display text-3xl font-bold text-foreground">
          Admin Access Restricted
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          You must be signed in with an administrator role to view this
          dashboard.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-full bg-primary px-6 py-2.5 text-xs font-bold uppercase text-primary-foreground"
        >
          Return Home
        </Link>
      </section>
    );
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-8 px-4 pt-28 pb-20 sm:px-8 lg:flex-row">
      <aside className="w-full shrink-0 lg:w-60">
        <div className="sticky top-24 rounded-2xl border border-white/10 bg-card p-4">
          <p className="px-3 pb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
            ADMIN CONSOLE
          </p>
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-medium text-foreground/80 transition-colors hover:bg-white/10 hover:text-primary"
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
