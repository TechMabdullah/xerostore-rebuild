import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { releaseExpiredReservations } from "@/lib/inventory";
import { reconcileAllWallets } from "@/lib/ledger";
import { sendTelegramAlert } from "@/lib/telegram";
import { ActivePlan, NewsletterSubscriber, Notification, Order, User } from "@/lib/models";

/**
 * Daily scheduled job (Vercel Cron on free tier or Upstash QStash):
 * 1. Releases expired stock reservations.
 * 2. Sends up to 2 pending-order payment proof reminders (at 6h and 24h).
 * 3. Sends one abandoned-checkout reminder for expired orders without proof.
 * 4. Sends plan renewal reminders at 7d, 3d, 1d before expiry, plus expired notice.
 * 5. Sends post-delivery review requests 3 days after approval.
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");

  if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();
  const releasedReservations = await releaseExpiredReservations();

  const now = Date.now();
  const sixHoursAgo = new Date(now - 6 * 60 * 60 * 1000);
  const twentyFourHoursAgo = new Date(now - 24 * 60 * 60 * 1000);
  const threeDaysAgo = new Date(now - 3 * 24 * 60 * 60 * 1000);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zerokhann.com";

  // 1. Pending-order proof reminders (max 2)
  const pendingOrders = await Order.find({
    status: "pending_payment",
    reminderCount: { $lt: 2 },
    createdAt: { $lte: sixHoursAgo },
  });

  let remindersSent = 0;
  for (const order of pendingOrders) {
    const shouldSendSecond =
      order.reminderCount === 1 && order.createdAt <= twentyFourHoursAgo;
    const shouldSendFirst = order.reminderCount === 0;
    if (!shouldSendFirst && !shouldSendSecond) continue;

    const user = await User.findById(order.userId).lean();
    if (!user?.email) continue;

    const res = await sendEmail({
      to: user.email,
      subject: `[ZEROKHANN] Complete your payment for Order ${order.orderNumber}`,
      html: `<p>Hi ${user.name || "there"},</p><p>Your order <strong>${order.orderNumber}</strong> (Rs ${order.totalPkr.toLocaleString()}) is awaiting payment proof.</p><p><a href="${siteUrl}/orders/${order.orderNumber}">Upload payment proof</a> to unlock your plan.</p>`,
    });

    if (res.sent) {
      await Order.updateOne(
        { _id: order._id },
        { $inc: { reminderCount: 1 }, $set: { lastReminderAt: new Date() } },
      );
      remindersSent += 1;
    }
  }

  // 2. Abandoned-checkout reminder (once)
  const expiredOrders = await Order.find({
    status: "expired",
    abandonedReminderSent: false,
  }).limit(25);

  let abandonedSent = 0;
  for (const order of expiredOrders) {
    const user = await User.findById(order.userId).lean();
    if (!user?.email) continue;

    const res = await sendEmail({
      to: user.email,
      subject: `[ZEROKHANN] Still interested in your plan? (${order.orderNumber})`,
      html: `<p>Your reservation for <strong>${order.orderNumber}</strong> expired. <a href="${siteUrl}/products">Browse plans</a> anytime to place a new order.</p>`,
    });

    if (res.sent) {
      await Order.updateOne(
        { _id: order._id },
        { $set: { abandonedReminderSent: true } },
      );
      abandonedSent += 1;
    }
  }

  // 3. Plan renewal reminders (7d, 3d, 1d, expired)
  const activePlans = await ActivePlan.find({
    status: { $in: ["active", "expiring_soon"] },
    renewalRemindersSent: { $lt: 4 },
  }).limit(100);

  let renewalSent = 0;
  for (const plan of activePlans) {
    const msLeft = new Date(plan.endDate).getTime() - now;
    const daysLeft = Math.ceil(msLeft / (1000 * 60 * 60 * 24));

    let nextStage = -1;
    if (daysLeft <= 0 && plan.renewalRemindersSent < 4) nextStage = 4;
    else if (daysLeft <= 1 && plan.renewalRemindersSent < 3) nextStage = 3;
    else if (daysLeft <= 3 && plan.renewalRemindersSent < 2) nextStage = 2;
    else if (daysLeft <= 7 && plan.renewalRemindersSent < 1) nextStage = 1;

    if (nextStage === -1) continue;

    const user = await User.findById(plan.userId).lean();
    if (!user?.email) continue;

    const renewUrl = `${siteUrl}/checkout?product=${encodeURIComponent(plan.productId.toString())}&variant=${encodeURIComponent(plan.variantId.toString())}`;
    const subject =
      nextStage === 4
        ? `[ZEROKHANN] Your ${plan.title} plan expired — renew now`
        : `[ZEROKHANN] Your ${plan.title} plan expires in ${daysLeft} day(s)`;

    const res = await sendEmail({
      to: user.email,
      subject,
      html: `<p>Hi ${user.name || "there"},</p><p>Your <strong>${plan.title}</strong> (${plan.variantLabel}) ${nextStage === 4 ? "has expired" : `expires in ${daysLeft} day(s)`}.</p><p><a href="${renewUrl}">1-Click Renew Now</a></p>`,
    });

    if (res.sent) {
      await ActivePlan.updateOne(
        { _id: plan._id },
        {
          $set: {
            renewalRemindersSent: nextStage,
            status: nextStage === 4 ? "expired" : "expiring_soon",
          },
        },
      );
      await Notification.create({
        userId: plan.userId,
        type: "plan_expiring",
        title:
          nextStage === 4
            ? `${plan.title} expired`
            : `${plan.title} expires in ${daysLeft}d`,
        href: "/account/plans",
      });
      renewalSent += 1;
    }
  }

  // 4. Post-delivery review requests (3 days after approval)
  const reviewOrders = await Order.find({
    status: { $in: ["approved", "delivered"] },
    reviewRequestSent: false,
    reviewedAt: { $lte: threeDaysAgo },
  }).limit(25);

  let reviewRequestsSent = 0;
  for (const order of reviewOrders) {
    const user = await User.findById(order.userId).lean();
    if (!user?.email) continue;

    const firstItem = order.items[0];
    const res = await sendEmail({
      to: user.email,
      subject: `[ZEROKHANN] How is your ${firstItem?.title || "plan"} working?`,
      html: `<p>Hi ${user.name || "there"},</p><p>We hope you're enjoying your order <strong>${order.orderNumber}</strong>. Leave a quick verified-buyer review on <a href="${siteUrl}/products/${firstItem?.slug || ""}">the product page</a>.</p>`,
    });

    if (res.sent) {
      await Order.updateOne(
        { _id: order._id },
        { $set: { reviewRequestSent: true } },
      );
      reviewRequestsSent += 1;
    }
  }

  // 5. Newsletter 3-email welcome series (step 1 -> 2 at day 3, step 2 -> 3 at day 6)
  const welcomeSubs = await NewsletterSubscriber.find({
    status: "active",
    welcomeStep: { $in: [1, 2] },
    confirmedAt: { $ne: null },
  }).limit(30);

  let welcomeSeriesSent = 0;
  for (const sub of welcomeSubs) {
    if (!sub.confirmedAt) continue;
    const daysSinceConfirm =
      (now - new Date(sub.confirmedAt).getTime()) / (1000 * 60 * 60 * 24);
    const shouldSendStep2 = sub.welcomeStep === 1 && daysSinceConfirm >= 3;
    const shouldSendStep3 = sub.welcomeStep === 2 && daysSinceConfirm >= 6;
    if (!shouldSendStep2 && !shouldSendStep3) continue;

    const unsubUrl = `${siteUrl}/api/newsletter/unsubscribe?token=${sub.unsubscribeToken}`;
    const subject = shouldSendStep2
      ? "[ZEROKHANN] How our warranty & instant vault work"
      : "[ZEROKHANN] Reminder: Your 10% welcome coupon is waiting";

    const res = await sendEmail({
      to: sub.email,
      subject,
      html: `<p>Thanks for joining ZEROKHANN! <a href="${siteUrl}/products">Explore active plans</a> or use your code <strong>${sub.welcomeCouponCode}</strong>.</p><p style="font-size:11px;color:#666;"><a href="${unsubUrl}">Unsubscribe</a></p>`,
    });

    if (res.sent) {
      await NewsletterSubscriber.updateOne(
        { _id: sub._id },
        { $set: { welcomeStep: shouldSendStep2 ? 2 : 3 } },
      );
      welcomeSeriesSent += 1;
    }
  }

  // 6. Nightly wallet-ledger reconciliation
  const reconciliation = await reconcileAllWallets();
  if (reconciliation.mismatches.length > 0) {
    const alertMsg = `🚨 <b>Wallet Reconciliation Mismatch</b>\nChecked: ${reconciliation.checked}\nMismatches: ${reconciliation.mismatches.length}`;
    await sendTelegramAlert(alertMsg);
    const adminEmail = process.env.ADMIN_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: "[ZEROKHANN CRITICAL] Wallet Ledger Mismatch Detected",
        html: `<pre>${JSON.stringify(reconciliation.mismatches, null, 2)}</pre>`,
      });
    }
  }

  return NextResponse.json({
    ok: true,
    releasedReservations,
    remindersSent,
    abandonedSent,
    renewalSent,
    reviewRequestsSent,
    welcomeSeriesSent,
    reconciliationChecked: reconciliation.checked,
    reconciliationMismatches: reconciliation.mismatches.length,
  });
}
