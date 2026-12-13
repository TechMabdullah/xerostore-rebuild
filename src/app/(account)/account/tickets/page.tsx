import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Ticket } from "@/lib/models";
import { TicketsClient } from "@/components/store/TicketsClient";

export default async function AccountTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const user = await getCurrentUser();
  const { plan } = await searchParams;

  if (!user) {
    return (
      <section className="mx-auto max-w-3xl px-6 pt-32 pb-24 text-center">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Sign in to access Support Tickets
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
  const docs = await Ticket.find({ userId: user.id })
    .sort({ updatedAt: -1 })
    .limit(30)
    .lean();

  const initialTickets = docs.map((t) => ({
    id: t._id.toString(),
    ticketNumber: t.ticketNumber,
    subject: t.subject,
    status: t.status,
    messages: t.messages
      .filter((m) => !m.isInternalNote)
      .map((m) => ({
        id: m._id?.toString() || "",
        senderRole: m.senderRole,
        body: m.body,
      })),
  }));

  return (
    <section className="mx-auto max-w-6xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        SUPPORT &amp; WARRANTY
      </span>
      <h1 className="mt-2 mb-8 font-display text-3xl font-bold text-foreground sm:text-4xl">
        Support Tickets
      </h1>
      <TicketsClient initialTickets={initialTickets} defaultPlanId={plan} />
    </section>
  );
}
