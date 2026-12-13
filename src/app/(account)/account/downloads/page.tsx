import Link from "next/link";
import { Download } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/lib/models";

export default async function AccountDownloadsPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to access Downloads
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
  const orders = await Order.find({
    userId: user.id,
    status: { $in: ["approved", "delivered"] },
  })
    .sort({ createdAt: -1 })
    .lean();

  const downloadableItems = orders.flatMap((o) =>
    o.items
      .filter((i) => i.deliveryType === "downloadable_file")
      .map((i) => ({
        orderNumber: o.orderNumber,
        itemId: i._id?.toString() || "",
        title: i.title,
        variantLabel: i.variantLabel,
        downloadCount: i.downloadCount,
        downloadLimit: i.downloadLimit,
      })),
  );

  return (
    <section className="mx-auto max-w-5xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        PRIVATE VAULT
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">
        Secure Downloads
      </h1>

      <div className="mt-8 space-y-4">
        {downloadableItems.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-card p-8 text-sm text-muted-foreground">
            No downloadable files in your account yet.
          </p>
        ) : (
          downloadableItems.map((item) => (
            <div
              key={item.itemId}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-card p-6"
            >
              <div>
                <p className="font-display text-lg font-bold text-foreground">
                  {item.title}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  {item.orderNumber} · {item.downloadCount}/{item.downloadLimit} downloads used
                </p>
              </div>
              <a
                href={`/api/downloads/${item.itemId}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-mono text-xs font-bold uppercase text-primary-foreground"
              >
                <Download className="h-3.5 w-3.5" />
                Get Signed Link
              </a>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
