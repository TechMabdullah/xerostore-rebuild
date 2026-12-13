import { NextResponse } from "next/server";
import { z } from "zod";
import { decryptSecret } from "@/lib/crypto";
import { connectDB } from "@/lib/db";
import { StockItem } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const verifySchema = z.object({
  licenseKey: z.string().trim().min(4).max(200),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`lic_verify:${ip}`, 20, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
    }

    const body: unknown = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
    }

    await connectDB();
    const soldItems = await StockItem.find({ status: "sold" }).limit(500).lean();

    for (const item of soldItems) {
      try {
        const plain = decryptSecret({
          encryptedKey: item.encryptedPayload,
          iv: item.iv,
          authTag: item.authTag,
        });
        if (plain === parsed.data.licenseKey) {
          return NextResponse.json({
            ok: true,
            valid: true,
            batchLabel: item.batchLabel,
          });
        }
      } catch {
        continue;
      }
    }

    return NextResponse.json(
      { ok: false, valid: false, error: "License key not found or inactive." },
      { status: 404 },
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Verification failed." }, { status: 500 });
  }
}
