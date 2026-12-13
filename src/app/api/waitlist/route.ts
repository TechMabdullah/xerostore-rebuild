import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { Waitlist } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const waitlistSchema = z.object({
  variantId: z.string().min(1),
  email: z.string().trim().email(),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`waitlist:${ip}`, 5, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ ok: false, error: "Too many requests." }, { status: 429 });
    }

    const body: unknown = await request.json();
    const parsed = waitlistSchema.safeParse(body);
    if (!parsed.success || !mongoose.Types.ObjectId.isValid(parsed.data.variantId)) {
      return NextResponse.json({ ok: false, error: "Invalid waitlist request." }, { status: 400 });
    }

    await connectDB();
    await Waitlist.findOneAndUpdate(
      {
        variantId: new mongoose.Types.ObjectId(parsed.data.variantId),
        email: parsed.data.email.toLowerCase(),
      },
      { $setOnInsert: { notified: false } },
      { upsert: true },
    );

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Waitlist failed." }, { status: 500 });
  }
}
