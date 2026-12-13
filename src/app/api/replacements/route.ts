import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import {
  ActivePlan,
  Notification,
  ReplacementRequest,
  Ticket,
  User,
} from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { uploadPrivateProof } from "@/lib/storage";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`replacement:${ip}`, 5, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many replacement requests." },
        { status: 429 },
      );
    }

    const user = await requireAuth();
    const formData = await request.formData();
    const activePlanId = String(formData.get("activePlanId") || "");
    const reason = String(formData.get("reason") || "").trim();
    const proof = formData.get("proof");

    if (!mongoose.Types.ObjectId.isValid(activePlanId)) {
      return NextResponse.json({ ok: false, error: "Invalid plan ID." }, { status: 400 });
    }

    if (reason.length < 10) {
      return NextResponse.json(
        { ok: false, error: "Please describe the issue (at least 10 characters)." },
        { status: 400 },
      );
    }

    await connectDB();
    const plan = await ActivePlan.findById(activePlanId);
    if (!plan || plan.userId.toString() !== user.id.toString()) {
      return NextResponse.json({ ok: false, error: "Active plan not found." }, { status: 404 });
    }

    if (new Date(plan.warrantyEndDate) < new Date()) {
      return NextResponse.json(
        { ok: false, error: "Warranty period has expired for this plan." },
        { status: 403 },
      );
    }

    let proofKey = "";
    if (proof instanceof File && proof.size > 0) {
      proofKey = await uploadPrivateProof(proof, "tickets");
    }

    const ticket = await Ticket.create({
      ticketNumber: `RPL-${Math.floor(100000 + Math.random() * 900000)}`,
      userId: user.id,
      orderId: plan.orderId,
      activePlanId: plan._id,
      subject: `Replacement Request: ${plan.title}`,
      status: "open",
      messages: [
        {
          senderId: user.id,
          senderRole: "customer",
          body: reason,
          attachments: proofKey ? [proofKey] : [],
          isInternalNote: false,
        },
      ],
    });

    const replacement = await ReplacementRequest.create({
      activePlanId: plan._id,
      orderId: plan.orderId,
      userId: user.id,
      productId: plan.productId,
      ticketId: ticket._id,
      reason,
      proofKey,
      status: "pending",
    });

    const adminEmail = process.env.ADMIN_ALERT_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[ZEROKHANN] Warranty Replacement Request — ${plan.title}`,
        html: `<p>${user.email} requested a warranty replacement for <strong>${plan.title}</strong> (${plan.variantLabel}).</p><p>Reason: ${reason}</p>`,
      });
    }

    const admins = await User.find({ role: "admin" }).select("_id").lean();
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((a) => ({
          userId: a._id,
          type: "ticket_reply",
          title: `Replacement request: ${plan.title}`,
          message: reason.slice(0, 80),
          href: "/admin/tickets",
        })),
      );
    }

    return NextResponse.json({
      ok: true,
      replacementId: replacement._id.toString(),
      ticketNumber: ticket.ticketNumber,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    const msg = err instanceof Error ? err.message : "Replacement request failed.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
