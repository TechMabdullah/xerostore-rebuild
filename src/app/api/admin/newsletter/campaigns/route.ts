import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, writeAuditLog } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { getRemainingDailyEmailQuota, sendEmail } from "@/lib/email";
import { NewsletterCampaign, NewsletterSubscriber } from "@/lib/models";

const campaignSchema = z.object({
  subject: z.string().trim().min(3).max(160),
  htmlBody: z.string().trim().min(10).max(20000),
  segment: z.string().default("all"),
  testEmail: z.string().email().optional(),
  confirmBatchOnQuotaWarning: z.boolean().optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [quota, activeCount, campaigns] = await Promise.all([
      getRemainingDailyEmailQuota(),
      NewsletterSubscriber.countDocuments({ status: "active" }),
      NewsletterCampaign.find().sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    return NextResponse.json({
      ok: true,
      quota,
      activeSubscribers: activeCount,
      campaigns: campaigns.map((c) => ({
        id: c._id.toString(),
        subject: c.subject,
        segment: c.segment,
        recipientCount: c.recipientCount,
        sentCount: c.sentCount,
        status: c.status,
        sentAt: c.sentAt,
      })),
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Failed to load campaigns." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const payload: unknown = await request.json();
    const parsed = campaignSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid campaign." },
        { status: 400 },
      );
    }

    await connectDB();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://zerokhann.com";

    // Test send mode
    if (parsed.data.testEmail) {
      const res = await sendEmail({
        to: parsed.data.testEmail,
        subject: `[TEST] ${parsed.data.subject}`,
        html: parsed.data.htmlBody,
      });
      return NextResponse.json({ ok: res.sent, reason: res.reason });
    }

    const query: Record<string, unknown> = { status: "active" };
    if (parsed.data.segment !== "all") {
      query.preferences = parsed.data.segment;
    }

    const recipients = await NewsletterSubscriber.find(query)
      .select("email unsubscribeToken")
      .lean();
    const quota = await getRemainingDailyEmailQuota();

    if (
      recipients.length > quota.remaining &&
      !parsed.data.confirmBatchOnQuotaWarning
    ) {
      return NextResponse.json(
        {
          ok: false,
          quotaWarning: true,
          recipientCount: recipients.length,
          remainingQuota: quota.remaining,
          error: `Campaign has ${recipients.length} recipients, but only ${quota.remaining} daily Gmail SMTP sends remain today. Confirm batch send to deliver up to quota.`,
        },
        { status: 409 },
      );
    }

    const batch = recipients.slice(0, quota.remaining);
    let sentCount = 0;

    for (const sub of batch) {
      const unsubUrl = `${siteUrl}/api/newsletter/unsubscribe?token=${sub.unsubscribeToken}`;
      const res = await sendEmail({
        to: sub.email,
        subject: parsed.data.subject,
        html: `${parsed.data.htmlBody}<hr/><p style="font-size:11px;color:#666;"><a href="${unsubUrl}">Unsubscribe in one click</a></p>`,
      });
      if (res.sent) sentCount += 1;
    }

    const campaign = await NewsletterCampaign.create({
      subject: parsed.data.subject,
      htmlBody: parsed.data.htmlBody,
      segment: parsed.data.segment,
      recipientCount: recipients.length,
      sentCount,
      status: sentCount === recipients.length ? "sent" : "partial",
      sentBy: admin.id,
      sentAt: new Date(),
    });

    await writeAuditLog({
      actor: admin,
      action: "newsletter.campaign_sent",
      targetType: "NewsletterCampaign",
      targetId: campaign._id.toString(),
      metadata: { sentCount, totalRecipients: recipients.length },
    });

    return NextResponse.json({
      ok: true,
      campaignId: campaign._id.toString(),
      sentCount,
      totalRecipients: recipients.length,
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin access required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Campaign send failed." }, { status: 500 });
  }
}
