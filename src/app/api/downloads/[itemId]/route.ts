import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order, Product } from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createSignedDownloadUrl } from "@/lib/storage";

export async function GET(
  request: Request,
  context: { params: Promise<{ itemId: string }> },
) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`download:${ip}`, 15, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many download requests." },
        { status: 429 },
      );
    }

    const user = await requireAuth();
    const { itemId } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(itemId)) {
      return NextResponse.json({ ok: false, error: "Invalid item ID." }, { status: 400 });
    }

    await connectDB();
    const order = await Order.findOne({
      userId: user.id,
      status: { $in: ["approved", "delivered"] },
      "items._id": new mongoose.Types.ObjectId(itemId),
    });

    if (!order) {
      return NextResponse.json(
        { ok: false, error: "Download not found or order not paid." },
        { status: 404 },
      );
    }

    const item = order.items.find((it) => it._id?.toString() === itemId);
    if (!item) {
      return NextResponse.json({ ok: false, error: "Item not found." }, { status: 404 });
    }

    if (item.downloadExpiresAt && item.downloadExpiresAt < new Date()) {
      return NextResponse.json(
        { ok: false, error: "Download window expired. Regenerate access from Account." },
        { status: 403 },
      );
    }

    if (item.downloadCount >= item.downloadLimit) {
      return NextResponse.json(
        { ok: false, error: "Download limit reached for this item." },
        { status: 403 },
      );
    }

    const product = await Product.findById(item.productId).lean();
    if (!product?.r2FileKey) {
      return NextResponse.json(
        { ok: false, error: "No downloadable file attached to this product." },
        { status: 404 },
      );
    }

    const signedUrl = await createSignedDownloadUrl(product.r2FileKey, 60);

    await Order.updateOne(
      { _id: order._id, "items._id": item._id },
      { $inc: { "items.$.downloadCount": 1 } },
    );

    return NextResponse.json({
      ok: true,
      signedUrl,
      expiresInSeconds: 60,
      remainingDownloads: Math.max(0, item.downloadLimit - (item.downloadCount + 1)),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json(
      { ok: false, error: "Failed to generate download link." },
      { status: 500 },
    );
  }
}
