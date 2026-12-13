import crypto from "crypto";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { Coupon, NewsletterSubscriber } from "@/lib/models";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") || "";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zerokhann.com";

  if (!token) {
    return NextResponse.redirect(`${siteUrl}/?newsletter=invalid`);
  }

  await connectDB();
  const sub = await NewsletterSubscriber.findOne({ confirmToken: token });
  if (!sub || sub.status === "unsubscribed") {
    return NextResponse.redirect(`${siteUrl}/?newsletter=invalid`);
  }

  let welcomeCoupon = sub.welcomeCouponCode;
  if (!welcomeCoupon) {
    welcomeCoupon = `ZK${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
    await Coupon.create({
      code: welcomeCoupon,
      type: "percent",
      value: 10,
      minSpendPkr: 500,
      maxUses: 1,
      usedCount: 0,
      singleUsePerUser: true,
      expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      isActive: true,
    });
  }

  await NewsletterSubscriber.updateOne(
    { _id: sub._id },
    {
      $set: {
        status: "active",
        confirmToken: "",
        confirmedAt: new Date(),
        welcomeCouponCode: welcomeCoupon,
        welcomeStep: 1,
      },
    },
  );

  const unsubUrl = `${siteUrl}/api/newsletter/unsubscribe?token=${sub.unsubscribeToken}`;
  await sendEmail({
    to: sub.email,
    subject: `[ZEROKHANN] Welcome! Here is your 10% off code: ${welcomeCoupon}`,
    html: `
      <h2>Welcome to ZEROKHANN</h2>
      <p>Your subscription is confirmed. Use single-use coupon <strong>${welcomeCoupon}</strong> at checkout for 10% off.</p>
      <p style="font-size:12px;color:#666;">Don't want emails? <a href="${unsubUrl}">Unsubscribe in one click</a>.</p>
    `,
  });

  return NextResponse.redirect(`${siteUrl}/?newsletter=confirmed`);
}
