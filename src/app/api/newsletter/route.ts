import { NextResponse } from "next/server";
import { newsletterSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`newsletter:${ip}`, 5, 60_000);

    if (!limit.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Too many requests. Try again in ${limit.retryAfterSeconds}s.`,
        },
        {
          status: 429,
          headers: { "Retry-After": String(limit.retryAfterSeconds) },
        },
      );
    }

    const body: unknown = await request.json();
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid email.",
        },
        { status: 400 },
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true });
    }

    const toEmail = process.env.ADMIN_ALERT_EMAIL || process.env.GMAIL_USER;
    if (toEmail) {
      await sendEmail({
        to: toEmail,
        subject: "[ZEROKHANN] New Newsletter Subscriber",
        html: `<p>Subscriber email: <strong>${parsed.data.email}</strong></p>`,
        text: `Subscriber email: ${parsed.data.email}`,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Internal server error." },
      { status: 500 },
    );
  }
}
