import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { Order, StoreSettings } from "@/lib/models";

export async function GET() {
  if (!process.env.MONGODB_URI) {
    return NextResponse.json({ ok: true, enabled: false, purchases: [] });
  }

  try {
    await connectDB();
    const settings = await StoreSettings.findOne({ key: "default" }).lean();
    if (settings && settings.showRecentPurchases === false) {
      return NextResponse.json({ ok: true, enabled: false, purchases: [] });
    }

    const recent = await Order.find({
      status: { $in: ["approved", "delivered"] },
    })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("items createdAt")
      .lean();

    const purchases = recent
      .filter((o) => o.items[0])
      .map((o) => ({
        title: o.items[0].title,
        variant: o.items[0].variantLabel,
        createdAt: o.createdAt,
      }));

    return NextResponse.json({ ok: true, enabled: true, purchases });
  } catch {
    return NextResponse.json({ ok: true, enabled: false, purchases: [] });
  }
}
