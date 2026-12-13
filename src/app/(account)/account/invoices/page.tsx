import Link from "next/link";
import { FileText } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Invoice } from "@/lib/models";

export default async function AccountInvoicesPage() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to view Invoices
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
  const invoices = await Invoice.find({ userId: user.id })
    .sort({ issuedAt: -1 })
    .lean();

  return (
    <section className="mx-auto max-w-5xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        BILLING RECEIPTS
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-foreground sm:text-4xl">
        PDF Invoices
      </h1>

      <div className="mt-8 space-y-4">
        {invoices.length === 0 ? (
          <p className="rounded-2xl border border-white/10 bg-card p-8 text-sm text-muted-foreground">
            Invoices are generated automatically once a payment is approved.
          </p>
        ) : (
          invoices.map((inv) => (
            <div
              key={inv._id.toString()}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-card p-6"
            >
              <div>
                <p className="font-display text-lg font-bold text-foreground">
                  {inv.invoiceNumber}
                </p>
                <p className="font-mono text-xs text-muted-foreground">
                  Issued {new Date(inv.issuedAt).toLocaleDateString()}
                </p>
              </div>
              <a
                href={`/api/invoices/${inv._id.toString()}/pdf`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-mono text-xs font-bold uppercase text-primary-foreground"
              >
                <FileText className="h-3.5 w-3.5" />
                Download PDF
              </a>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
