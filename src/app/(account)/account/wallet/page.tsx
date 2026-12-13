import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { WalletTransaction } from "@/lib/models";
import { WalletTopUpClient } from "@/components/store/WalletTopUpClient";

export default async function WalletPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to add funds to your wallet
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
  const docs = await WalletTransaction.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .limit(20)
    .lean();

  const transactions = docs.map((d) => ({
    id: d._id.toString(),
    type: d.type,
    amountPkr: d.amountPkr,
    method: d.method,
    status: d.status,
    txId: d.txId,
    createdAt: new Date(d.createdAt).toLocaleDateString(),
  }));

  return (
    <section className="mx-auto max-w-6xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        ACCOUNT WALLET
      </span>
      <h1 className="mt-2 mb-8 font-display text-3xl font-bold text-foreground sm:text-4xl">
        Add Funds &amp; Store Credit
      </h1>
      <WalletTopUpClient
        balancePkr={user.walletBalancePkr}
        transactions={transactions}
      />
    </section>
  );
}
