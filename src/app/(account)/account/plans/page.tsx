import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ActivePlan } from "@/lib/models";

function computeDaysLeft(endDate: Date, nowMs: number): number {
  return Math.max(
    0,
    Math.ceil((new Date(endDate).getTime() - nowMs) / (1000 * 60 * 60 * 24)),
  );
}

export default async function MyPlansPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to view My Plans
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
  const plans = await ActivePlan.find({ userId: user.id })
    .sort({ endDate: 1 })
    .lean();
  const nowDate = new Date();
  const nowMs = nowDate.getTime();

  return (
    <section className="mx-auto max-w-6xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        MY PLANS &amp; CREDENTIALS
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">
        Active Subscriptions &amp; Keys
      </h1>

      {plans.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-white/10 bg-card p-10 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-primary" />
          <p className="mt-4 text-sm text-muted-foreground">
            You don&apos;t have any active plans yet.
          </p>
          <Link
            href="/products"
            className="mt-5 inline-flex rounded-full bg-primary px-6 py-2.5 text-xs font-bold uppercase text-primary-foreground"
          >
            Browse Plans
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
          {plans.map((plan) => {
            const daysLeft = computeDaysLeft(plan.endDate, nowMs);
            const inWarranty = new Date(plan.warrantyEndDate) >= nowDate;

            return (
              <div
                key={plan._id.toString()}
                className="rounded-2xl border border-white/10 bg-card p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-primary/15 px-3 py-1 font-mono text-[10px] uppercase text-primary">
                    {plan.status.replace("_", " ")}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {daysLeft}d remaining
                  </span>
                </div>

                <h2 className="mt-4 font-display text-xl font-bold text-foreground">
                  {plan.title}
                </h2>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  {plan.variantLabel}
                </p>

                {plan.deliveryNote && (
                  <div className="mt-4 rounded-xl border border-white/10 bg-[#0D0D12] p-3 font-mono text-xs text-foreground">
                    {plan.deliveryNote}
                  </div>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <Link
                    href={`/checkout?product=${encodeURIComponent(plan.productId.toString())}&variant=${encodeURIComponent(plan.variantId.toString())}`}
                    className="rounded-full bg-primary px-4 py-2 font-mono text-[11px] font-bold uppercase text-primary-foreground"
                  >
                    Renew Plan
                  </Link>

                  {inWarranty && (
                    <Link
                      href={`/account/tickets?plan=${plan._id.toString()}`}
                      className="rounded-full border border-white/15 px-4 py-2 font-mono text-[11px] text-muted-foreground hover:border-primary hover:text-primary"
                    >
                      Request Replacement
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
