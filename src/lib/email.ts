import nodemailer from "nodemailer";
import { connectDB } from "@/lib/db";
import { EmailQuotaLog } from "@/lib/models";

const GMAIL_DAILY_SAFE_LIMIT = 450;

function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function getTodayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function getRemainingDailyEmailQuota(): Promise<{
  used: number;
  limit: number;
  remaining: number;
}> {
  await connectDB();
  const dateKey = getTodayDateKey();
  const doc = await EmailQuotaLog.findOne({ dateKey }).lean();
  const used = doc?.sentCount ?? 0;
  return {
    used,
    limit: GMAIL_DAILY_SAFE_LIMIT,
    remaining: Math.max(0, GMAIL_DAILY_SAFE_LIMIT - used),
  };
}

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: Buffer;
    contentType?: string;
  }>;
}

/**
 * Sends an email via Gmail SMTP and increments the daily quota counter.
 * Fails gracefully in local environments where GMAIL_USER / GMAIL_APP_PASSWORD are not yet set.
 */
export async function sendEmail(options: SendEmailOptions): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const transporter = getTransporter();
  const fromEmail = process.env.GMAIL_USER || "hello@zerokhann.com";

  if (!transporter) {
    return { sent: false, reason: "Gmail SMTP credentials not configured." };
  }

  const quota = await getRemainingDailyEmailQuota();
  const recipientCount = Array.isArray(options.to) ? options.to.length : 1;
  if (quota.remaining < recipientCount) {
    return {
      sent: false,
      reason: `Daily Gmail SMTP quota reached (${quota.used}/${quota.limit}).`,
    };
  }

  await transporter.sendMail({
    from: `"ZEROKHANN Studio" <${fromEmail}>`,
    to: options.to,
    replyTo: options.replyTo,
    subject: options.subject,
    html: options.html,
    text: options.text,
    attachments: options.attachments,
  });

  await connectDB();
  await EmailQuotaLog.findOneAndUpdate(
    { dateKey: getTodayDateKey() },
    { $inc: { sentCount: recipientCount } },
    { upsert: true },
  );

  return { sent: true };
}
