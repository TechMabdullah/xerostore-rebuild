import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";

export default async function AccountOrdersPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to view your orders
        </h1>
        <Link
          href="/sign-in"
          className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase text-primary-foreground"
        >
          Sign In
        </Link>
      </section>
    );
  }

  await connectDB();
  const orders = await Order.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <section className="mx-auto max-w-5xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        ORDER HISTORY
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">
        Your Orders
      </h1>

      <div className="mt-8 space-y-4">
        {orders.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-card p-8 text-sm text-muted-foreground">
            No orders yet.
          </p>
        ) : (
          orders.map((order) => (
            <Link
              key={order._id.toString()}
              href={`/orders/${order.orderNumber}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-card p-6 transition-colors hover:border-primary/50"
            >
              <div>
                <p className="font-display text-lg font-bold text-foreground">
                  {order.orderNumber}
                </p>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {order.items.map((i) => i.title).join(", ")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-bold text-primary">
                  Rs {order.totalPkr.toLocaleString()}
                </p>
                <span className="font-mono text-[11px] uppercase text-muted-foreground">
                  {order.status.replace("_", " ")}
                </span>
              </div>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
