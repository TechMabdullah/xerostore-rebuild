import Link from "next/link";
import { Share2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Referral } from "@/lib/models";

export default async function AccountReferralsPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-slate-900">Sign in to view Referrals</h1>
        <Link href="/sign-in" className="mt-6 inline-flex rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase text-primary-foreground">
          Sign In
        </Link>
      </section>
    );
  }

  await connectDB();
  const referrals = await Referral.find({ referrerUserId: user.id }).lean();
  const earnedPkr = referrals
    .filter((r) => r.status === "credited")
    .reduce((sum, r) => sum + r.rewardPkr, 0);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zerokhann.com";
  const refLink = `${siteUrl}/sign-up?ref=${user.id.toString().slice(-8)}`;

  return (
    <section className="mx-auto max-w-4xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
        REFERRALS
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
        Invite Friends &amp; Earn PKR Credit
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Earn Rs 200 wallet credit when a referred friend completes their first
        qualifying purchase.
      </p>

      <div className="mt-8 rounded-2xl border border-indigo-200 bg-indigo-50 p-6">
        <p className="font-mono text-xs uppercase text-primary">Your Referral Link</p>
        <div className="mt-2 flex items-center gap-3">
          <Share2 className="h-4 w-4 shrink-0 text-primary" />
          <code className="break-all font-mono text-xs font-semibold text-slate-900">
            {refLink}
          </code>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="font-mono text-xs text-slate-500">Total Signups</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900">
            {referrals.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="font-mono text-xs text-slate-500">Wallet Earned</p>
          <p className="mt-2 font-display text-3xl font-bold text-primary">
            Rs {earnedPkr.toLocaleString()}
          </p>
        </div>
      </div>
    </section>
  );
}
