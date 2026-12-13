import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin, writeAuditLog } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Coupon } from "@/lib/models";

const couponSchema = z.object({
  code: z.string().trim().min(3).max(32),
  type: z.enum(["percent", "fixed"]),
  value: z.number().int().min(1),
  minSpendPkr: z.number().int().min(0).default(0),
  maxUses: z.number().int().min(0).default(0),
});

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();
    const coupons = await Coupon.find().sort({ createdAt: -1 }).limit(50).lean();
    return NextResponse.json({
      ok: true,
      coupons: coupons.map((c) => ({
        id: c._id.toString(),
        code: c.code,
        type: c.type,
        value: c.value,
        minSpendPkr: c.minSpendPkr,
        usedCount: c.usedCount,
        maxUses: c.maxUses,
        isActive: c.isActive,
      })),
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const body: unknown = await request.json();
    const parsed = couponSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid coupon." }, { status: 400 });
    }

    await connectDB();
    const created = await Coupon.create({
      code: parsed.data.code.toUpperCase(),
      type: parsed.data.type,
      value: parsed.data.value,
      minSpendPkr: parsed.data.minSpendPkr,
      maxUses: parsed.data.maxUses,
      isActive: true,
    });

    await writeAuditLog({
      actor: admin,
      action: "coupon.created",
      targetType: "Coupon",
      targetId: created._id.toString(),
      metadata: { code: created.code },
    });

    return NextResponse.json({ ok: true, id: created._id.toString() });
  } catch {
    return NextResponse.json({ ok: false, error: "Failed to create coupon." }, { status: 500 });
  }
}
