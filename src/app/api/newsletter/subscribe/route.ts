import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { NewsletterSubscriber } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { newsletterSchema } from "@/lib/validations";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`nl_sub:${ip}`, 5, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: `Too many requests. Try again in ${limit.retryAfterSeconds}s.` },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid email." },
        { status: 400 },
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true, status: "pending" });
    }

    await connectDB();
    const email = parsed.data.email.toLowerCase();
    const existing = await NewsletterSubscriber.findOne({ email });

    if (existing?.status === "unsubscribed") {
      return NextResponse.json(
        {
          ok: false,
          error: "This address previously unsubscribed and cannot be re-added.",
        },
        { status: 403 },
      );
    }

    const confirmToken = crypto.randomBytes(24).toString("hex");
    const unsubscribeToken =
      existing?.unsubscribeToken || crypto.randomBytes(24).toString("hex");
    const preferences = parsed.data.preferences?.length
      ? parsed.data.preferences
      : ["new_plans", "price_drops"];

    await NewsletterSubscriber.findOneAndUpdate(
      { email },
      {
        $set: {
          confirmToken,
          preferences,
          status: existing?.status === "active" ? "active" : "pending",
        },
        $setOnInsert: {
          email,
          unsubscribeToken,
          welcomeStep: 0,
        },
      },
      { upsert: true },
    );

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zerokhann.com";
    const confirmUrl = `${siteUrl}/api/newsletter/confirm?token=${confirmToken}`;

    await sendEmail({
      to: email,
      subject: "[ZEROKHANN] Confirm your subscription",
      html: `
        <h2>Confirm your ZEROKHANN subscription</h2>
        <p>Click below to confirm your email and receive your single-use welcome coupon:</p>
        <p><a href="${confirmUrl}">Confirm Subscription</a></p>
      `,
    });

    return NextResponse.json({
      ok: true,
      status: existing?.status === "active" ? "active" : "pending",
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Subscription failed." },
      { status: 500 },
    );
  }
}
