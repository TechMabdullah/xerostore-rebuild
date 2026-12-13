import { notFound } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Clock, FileText, PackageCheck, ShieldCheck } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Invoice, Order } from "@/lib/models";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "pending_payment", label: "Ordered", icon: Clock },
  { key: "proof_submitted", label: "Proof Submitted", icon: FileText },
  { key: "approved", label: "Approved", icon: ShieldCheck },
  { key: "delivered", label: "Delivered", icon: PackageCheck },
];

export default async function OrderStatusPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;

  let user;
  try {
    user = await requireAuth();
  } catch {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to view order {orderNumber}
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
  const order = await Order.findOne({ orderNumber }).lean();
  if (
    !order ||
    (order.userId.toString() !== user.id.toString() && user.role !== "admin")
  ) {
    notFound();
  }

  const invoice = await Invoice.findOne({ orderId: order._id }).lean();
  const activeStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order.status),
  );

  return (
    <section className="mx-auto max-w-4xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        ORDER STATUS
      </span>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {order.orderNumber}
        </h1>
        <span className="rounded-full border border-primary/40 bg-primary/15 px-4 py-1.5 font-mono text-xs uppercase text-primary">
          {order.status.replace("_", " ")}
        </span>
      </div>

      {/* Animated Timeline Stepper */}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const completed = idx <= activeStepIdx;
          return (
            <div
              key={step.key}
              className={cn(
                "rounded-2xl border p-4 transition-colors",
                completed
                  ? "border-primary/50 bg-primary/10"
                  : "border-white/10 bg-card",
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  completed ? "text-primary" : "text-muted-foreground",
                )}
              />
              <p className="mt-3 font-mono text-xs font-semibold text-foreground">
                {step.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Items & Actions */}
      <div className="mt-8 rounded-2xl border border-white/10 bg-card p-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Items
        </h2>
        <div className="mt-4 divide-y divide-white/10">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-3">
              <div>
                <p className="font-display text-base font-bold text-foreground">
                  {item.title}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {item.variantLabel} × {item.quantity}
                </p>
              </div>
              <span className="font-mono text-sm text-primary">
                Rs {(item.unitPricePkr * item.quantity).toLocaleString()}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
          <div>
            <p className="font-mono text-xs text-muted-foreground">
              Total: Rs {order.totalPkr.toLocaleString()} ({order.paymentMethod.toUpperCase()})
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {invoice && (
              <a
                href={`/api/invoices/${invoice._id.toString()}/pdf`}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-2.5 font-mono text-xs text-foreground hover:border-primary hover:text-primary"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                Download Invoice PDF
              </a>
            )}
            <Link
              href="/account/plans"
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-mono text-xs font-bold uppercase text-primary-foreground"
            >
              Go to My Plans
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
