import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order, Review } from "@/lib/models";

const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10).max(1000),
});

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const payload: unknown = await request.json();
    const parsed = reviewSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message || "Invalid review." },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(parsed.data.productId)) {
      return NextResponse.json({ ok: false, error: "Invalid product." }, { status: 400 });
    }

    await connectDB();
    const productObjId = new mongoose.Types.ObjectId(parsed.data.productId);

    const verifiedOrder = await Order.findOne({
      userId: user.id,
      status: { $in: ["approved", "delivered"] },
      "items.productId": productObjId,
    }).lean();

    if (!verifiedOrder) {
      return NextResponse.json(
        { ok: false, error: "Only verified buyers can submit a review." },
        { status: 403 },
      );
    }

    const review = await Review.create({
      productId: productObjId,
      userId: user.id,
      rating: parsed.data.rating,
      title: parsed.data.title || "",
      body: parsed.data.body,
      verifiedBuyer: true,
    });

    return NextResponse.json({ ok: true, reviewId: review._id.toString() });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: "Failed to post review." }, { status: 500 });
  }
}
