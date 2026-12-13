import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { Notification, Ticket, User } from "@/lib/models";
import { ticketReplySchema } from "@/lib/validations";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, error: "Invalid ticket ID." }, { status: 400 });
    }

    const body: unknown = await request.json();
    const parsed = ticketReplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid reply." },
        { status: 400 },
      );
    }

    await connectDB();
    const ticket = await Ticket.findById(id);
    if (!ticket) {
      return NextResponse.json({ ok: false, error: "Ticket not found." }, { status: 404 });
    }

    if (
      ticket.userId.toString() !== user.id.toString() &&
      user.role !== "admin"
    ) {
      return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
    }

    const isAdmin = user.role === "admin";
    const isInternalNote = isAdmin && Boolean(parsed.data.isInternalNote);

    ticket.messages.push({
      senderId: user.id,
      senderRole: isAdmin ? "admin" : "customer",
      body: parsed.data.message,
      isInternalNote,
    });

    if (!isInternalNote) {
      ticket.status = isAdmin ? "waiting_customer" : "open";
    }
    await ticket.save();

    if (isAdmin && !isInternalNote) {
      const owner = await User.findById(ticket.userId).lean();
      if (owner?.email) {
        await sendEmail({
          to: owner.email,
          subject: `[ZEROKHANN] Reply on Ticket ${ticket.ticketNumber}`,
          html: `<p>Support replied to your ticket <strong>${ticket.ticketNumber}</strong>:</p><p>${parsed.data.message}</p>`,
        });
      }
      await Notification.create({
        userId: ticket.userId,
        type: "ticket_reply",
        title: `Reply on ${ticket.ticketNumber}`,
        message: parsed.data.message.slice(0, 80),
        href: "/account/tickets",
      });
    }

    return NextResponse.json({ ok: true, status: ticket.status });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: "Reply failed." }, { status: 500 });
  }
}
