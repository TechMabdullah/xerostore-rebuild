import { Tag } from "lucide-react";
import { connectDB } from "@/lib/db";
import { Coupon } from "@/lib/models";

export default async function AccountCouponsPage() {
  let coupons: Array<{
    _id: { toString(): string };
    code: string;
    type: string;
    value: number;
    minSpendPkr: number;
  }> = [];

  if (process.env.MONGODB_URI) {
    await connectDB();
    coupons = await Coupon.find({ isActive: true }).limit(20).lean();
  }

  return (
    <section className="mx-auto max-w-4xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
        PROMO CODES
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
        Available Coupons
      </h1>

      <div className="mt-8 space-y-4">
        {coupons.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
            <Tag className="mx-auto mb-3 h-8 w-8 text-primary" />
            Subscribe to our newsletter for a single-use 10% welcome coupon!
          </div>
        ) : (
          coupons.map((c) => (
            <div
              key={c._id.toString()}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div>
                <p className="font-mono text-base font-bold text-primary">{c.code}</p>
                <p className="text-xs text-slate-500">
                  Min spend: Rs {c.minSpendPkr.toLocaleString()}
                </p>
              </div>
              <span className="rounded-full bg-indigo-50 px-4 py-1.5 font-mono text-xs font-bold text-primary">
                {c.type === "percent" ? `${c.value}% OFF` : `Rs ${c.value} OFF`}
              </span>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
