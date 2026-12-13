import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { Notification, User, WalletTransaction } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { uploadPrivateProof } from "@/lib/storage";
import { walletTopupSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`wallet_topup:${ip}`, 6, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many requests. Please wait a minute." },
        { status: 429 },
      );
    }

    const user = await requireAuth();
    const formData = await request.formData();

    const parsed = walletTopupSchema.safeParse({
      amountPkr: formData.get("amountPkr"),
      currency: formData.get("currency") || "PKR",
      method: formData.get("method"),
      txId: formData.get("txId"),
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid top-up details.",
        },
        { status: 400 },
      );
    }

    const file = formData.get("proof");
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "Payment proof screenshot or PDF is required." },
        { status: 400 },
      );
    }

    const proofKey = await uploadPrivateProof(file, "proofs");

    await connectDB();
    const tx = await WalletTransaction.create({
      userId: user.id,
      type: "topup",
      amountPkr: parsed.data.amountPkr,
      currency: parsed.data.currency,
      method: parsed.data.method,
      txId: parsed.data.txId,
      proofKey,
      status: "pending",
      note: `Add Funds request (${parsed.data.method.toUpperCase()})`,
    });

    const adminEmail = process.env.ADMIN_ALERT_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[ZEROKHANN] Wallet Top-Up Request — Rs ${parsed.data.amountPkr.toLocaleString()}`,
        html: `<p>${user.email} requested a wallet top-up of <strong>Rs ${parsed.data.amountPkr.toLocaleString()}</strong> via ${parsed.data.method} (TX: ${parsed.data.txId}).</p>`,
      });
    }

    const admins = await User.find({ role: "admin" }).select("_id").lean();
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((a) => ({
          userId: a._id,
          type: "system",
          title: `Wallet top-up: Rs ${parsed.data.amountPkr.toLocaleString()}`,
          message: `${user.email} · TX ${parsed.data.txId}`,
          href: "/admin/payments",
        })),
      );
    }

    return NextResponse.json({
      ok: true,
      transactionId: tx._id.toString(),
      status: tx.status,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    const msg = err instanceof Error ? err.message : "Top-up submission failed.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}
