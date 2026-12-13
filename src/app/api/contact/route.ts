import { NextResponse } from "next/server";
import { contactSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { sendEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`contact:${ip}`, 5, 60_000);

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
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid input.",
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
        replyTo: parsed.data.email,
        subject: `[ZEROKHANN] ${parsed.data.service} — ${parsed.data.name}`,
        html: `
          <h2>New Inquiry from ${parsed.data.name}</h2>
          <p><strong>Email:</strong> ${parsed.data.email}</p>
          <p><strong>Service:</strong> ${parsed.data.service}</p>
          <p><strong>Budget:</strong> ${parsed.data.budget || "Not specified"}</p>
          <p>${parsed.data.message.replace(/\n/g, "<br/>")}</p>
        `,
        text: `${parsed.data.name} (${parsed.data.email})\n${parsed.data.service}\n\n${parsed.data.message}`,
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
