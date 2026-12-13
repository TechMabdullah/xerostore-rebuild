import Link from "next/link";
import { connectDB } from "@/lib/db";
import {
  ActivePlan,
  FulfillmentTask,
  Order,
  Ticket,
  WalletTransaction,
} from "@/lib/models";

export default async function AdminOverviewPage() {
  let pendingOrders = 0;
  let pendingWallet = 0;
  let pendingFulfillment = 0;
  let openTickets = 0;
  let activePlans = 0;
  let totalRevenue = 0;

  if (process.env.MONGODB_URI) {
    await connectDB();

    const [po, pw, pf, ot, ap, revenueAgg] = await Promise.all([
      Order.countDocuments({ status: "proof_submitted" }),
      WalletTransaction.countDocuments({ type: "topup", status: "pending" }),
      FulfillmentTask.countDocuments({ status: { $ne: "delivered" } }),
      Ticket.countDocuments({ status: { $ne: "resolved" } }),
      ActivePlan.countDocuments({
        status: { $in: ["active", "expiring_soon"] },
      }),
      Order.aggregate<{ total: number }>([
        { $match: { status: { $in: ["approved", "delivered"] } } },
        { $group: { _id: null, total: { $sum: "$totalPkr" } } },
      ]),
    ]);

    pendingOrders = po;
    pendingWallet = pw;
    pendingFulfillment = pf;
    openTickets = ot;
    activePlans = ap;
    totalRevenue = revenueAgg[0]?.total ?? 0;
  }

  const kpis = [
    {
      label: "Total Revenue",
      value: `Rs ${totalRevenue.toLocaleString()}`,
      href: "/admin/payments",
    },
    {
      label: "Pending Payments",
      value: String(pendingOrders + pendingWallet),
      href: "/admin/payments",
    },
    {
      label: "Fulfillment Queue",
      value: String(pendingFulfillment),
      href: "/admin/fulfillment",
    },
    {
      label: "Open Tickets",
      value: String(openTickets),
      href: "/admin/tickets",
    },
    {
      label: "Active Plans",
      value: String(activePlans),
      href: "/admin/inventory",
    },
  ];

  return (
    <div>
      <h1 className="font-display text-3xl font-bold tracking-tight text-foreground">
        Overview
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Live store metrics, queues, and operational alerts.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="rounded-2xl border border-white/10 bg-card p-6 transition-colors hover:border-primary/50"
          >
            <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {kpi.label}
            </span>
            <div className="mt-3 font-display text-3xl font-bold tabular-nums text-primary">
              {kpi.value}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
