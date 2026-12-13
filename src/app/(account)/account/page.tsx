import Link from "next/link";
import {
  Download,
  FileText,
  LifeBuoy,
  Package,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ActivePlan, Order } from "@/lib/models";

export default async function AccountPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to access your ZEROKHANN account
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          View active plans, encrypted credentials, invoices, and wallet balance.
        </p>
        <Link
          href="/sign-in"
          className="mt-6 inline-flex rounded-full bg-primary px-7 py-3 text-xs font-bold uppercase text-primary-foreground"
        >
          Sign In
        </Link>
      </section>
    );
  }

  await connectDB();
  const [activePlansCount, ordersCount] = await Promise.all([
    ActivePlan.countDocuments({ userId: user.id, status: { $in: ["active", "expiring_soon"] } }),
    Order.countDocuments({ userId: user.id }),
  ]);

  const cards = [
    {
      title: "My Plans",
      value: `${activePlansCount} Active`,
      href: "/account/plans",
      icon: ShieldCheck,
      desc: "Live expiry countdowns, credential reveal & 1-click renewals",
    },
    {
      title: "Account Wallet",
      value: `Rs ${user.walletBalancePkr.toLocaleString()}`,
      href: "/account/wallet",
      icon: Wallet,
      desc: "Add funds via PKR or Crypto for instant 1-click checkout",
    },
    {
      title: "Orders",
      value: `${ordersCount} Total`,
      href: "/account/orders",
      icon: Package,
      desc: "Track payment proof approval and delivery timeline",
    },
    {
      title: "Downloads",
      value: "Vault",
      href: "/account/downloads",
      icon: Download,
      desc: "Signed 60-second private file downloads",
    },
    {
      title: "Invoices",
      value: "PDFs",
      href: "/account/invoices",
      icon: FileText,
      desc: "Download numbered PDF receipts for approved orders",
    },
    {
      title: "Support Tickets",
      value: "Help",
      href: "/account/tickets",
      icon: LifeBuoy,
      desc: "Open tickets & warranty replacement requests",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        ACCOUNT VAULT
      </span>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
        Welcome, {user.name}
      </h1>
      <p className="mt-2 font-mono text-xs text-muted-foreground">
        {user.email}
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-2xl border border-white/10 bg-card p-6 transition-colors hover:border-primary/50"
            >
              <div className="flex items-center justify-between">
                <Icon className="h-5 w-5 text-primary" />
                <span className="font-mono text-xs font-bold text-primary">
                  {card.value}
                </span>
              </div>
              <h2 className="mt-5 font-display text-xl font-bold text-foreground group-hover:text-primary">
                {card.title}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {card.desc}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
