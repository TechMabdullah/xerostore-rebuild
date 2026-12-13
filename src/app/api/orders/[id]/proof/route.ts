import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { Notification, Order, User } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { uploadPrivateProof } from "@/lib/storage";
import { proofSubmissionSchema } from "@/lib/validations";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`proof:${ip}`, 8, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many upload attempts. Wait a minute." },
        { status: 429 },
      );
    }

    const user = await requireAuth();
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ ok: false, error: "Invalid order ID." }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findById(id);
    if (!order || order.userId.toString() !== user.id.toString()) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }

    if (order.status !== "pending_payment") {
      return NextResponse.json(
        { ok: false, error: "Payment proof already submitted or order closed." },
        { status: 400 },
      );
    }

    const formData = await request.formData();
    const txIdRaw = String(formData.get("txId") || "");
    const file = formData.get("proof");

    const parsed = proofSubmissionSchema.safeParse({ txId: txIdRaw });
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid TX ID." },
        { status: 400 },
      );
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Payment screenshot or PDF is required." },
        { status: 400 },
      );
    }

    const proofKey = await uploadPrivateProof(file, "proofs");

    await Order.updateOne(
      { _id: order._id },
      {
        $set: {
          txId: parsed.data.txId,
          proofKey,
          status: "proof_submitted",
        },
      },
    );

    // Notify admins
    const adminEmail = process.env.ADMIN_ALERT_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[ZEROKHANN] Payment Proof Submitted — ${order.orderNumber}`,
        html: `<p>Order <strong>${order.orderNumber}</strong> (Rs ${order.totalPkr.toLocaleString()}) has a new payment proof (TX: ${parsed.data.txId}). Review it in the Admin Payments Queue.</p>`,
      });
    }

    const admins = await User.find({ role: "admin" }).select("_id").lean();
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((a) => ({
          userId: a._id,
          type: "system",
          title: `New payment proof: ${order.orderNumber}`,
          message: `TX: ${parsed.data.txId}`,
          href: "/admin/payments",
        })),
      );
    }

    return NextResponse.json({ ok: true, status: "proof_submitted" });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
