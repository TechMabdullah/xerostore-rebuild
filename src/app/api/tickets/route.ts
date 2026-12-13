import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { Notification, Ticket, User } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { ticketCreateSchema } from "@/lib/validations";

function generateTicketNumber(): string {
  return `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
}

export async function GET() {
  try {
    const user = await requireAuth();
    await connectDB();

    const query = user.role === "admin" ? {} : { userId: user.id };
    const tickets = await Ticket.find(query)
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({
      ok: true,
      tickets: tickets.map((t) => ({
        id: t._id.toString(),
        ticketNumber: t.ticketNumber,
        subject: t.subject,
        status: t.status,
        updatedAt: t.updatedAt,
        messages: t.messages
          .filter((m) => user.role === "admin" || !m.isInternalNote)
          .map((m) => ({
            id: m._id?.toString() || "",
            senderRole: m.senderRole,
            body: m.body,
            isInternalNote: m.isInternalNote,
            createdAt: m.createdAt,
          })),
      })),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: "Failed to load tickets." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`ticket:${ip}`, 8, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, error: "Too many ticket requests." }, { status: 429 });
    }

    const user = await requireAuth();
    const body: unknown = await request.json();
    const parsed = ticketCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid ticket." },
        { status: 400 },
      );
    }

    await connectDB();
    const orderId =
      parsed.data.orderId && mongoose.Types.ObjectId.isValid(parsed.data.orderId)
        ? new mongoose.Types.ObjectId(parsed.data.orderId)
        : null;

    const ticket = await Ticket.create({
      ticketNumber: generateTicketNumber(),
      userId: user.id,
      orderId,
      subject: parsed.data.subject,
      status: "open",
      messages: [
        {
          senderId: user.id,
          senderRole: "customer",
          body: parsed.data.message,
          isInternalNote: false,
        },
      ],
    });

    const adminEmail = process.env.ADMIN_ALERT_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[ZEROKHANN] New Ticket ${ticket.ticketNumber}: ${ticket.subject}`,
        html: `<p>From <strong>${user.email}</strong>:</p><p>${parsed.data.message}</p>`,
      });
    }

    const admins = await User.find({ role: "admin" }).select("_id").lean();
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((a) => ({
          userId: a._id,
          type: "ticket_reply",
          title: `New ticket: ${ticket.ticketNumber}`,
          message: ticket.subject,
          href: "/admin/tickets",
        })),
      );
    }

    return NextResponse.json({
      ok: true,
      ticketNumber: ticket.ticketNumber,
      ticketId: ticket._id.toString(),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: "Unable to create ticket." }, { status: 500 });
  }
}
