import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { reserveStockAtomically } from "@/lib/inventory";
import {
  Coupon,
  Order,
  Product,
  ProductVariant,
  User,
  WalletTransaction,
} from "@/lib/models";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { checkoutCreateSchema } from "@/lib/validations";

function generateOrderNumber(): string {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `ZK-${rand}`;
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`checkout:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many checkout requests." },
        { status: 429 },
      );
    }

    const user = await requireAuth();
    const body: unknown = await request.json();
    const parsed = checkoutCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: parsed.error.issues[0]?.message || "Invalid checkout payload.",
        },
        { status: 400 },
      );
    }

    await connectDB();

    const orderObjectId = new mongoose.Types.ObjectId();
    const orderItems = [];
    let subtotalPkr = 0;

    for (const item of parsed.data.items) {
      if (
        !mongoose.Types.ObjectId.isValid(item.productId) ||
        !mongoose.Types.ObjectId.isValid(item.variantId)
      ) {
        return NextResponse.json(
          { ok: false, error: "Invalid product or variant identifier." },
          { status: 400 },
        );
      }

      const product = await Product.findById(item.productId);
      const variant = await ProductVariant.findById(item.variantId);
      if (!product || !variant || !product.isPublished || !variant.isActive) {
        return NextResponse.json(
          { ok: false, error: "Product or plan variant is unavailable." },
          { status: 404 },
        );
      }

      const reservation = await reserveStockAtomically({
        orderId: orderObjectId,
        productId: product._id,
        variantId: variant._id,
        quantity: item.quantity,
        actorId: user.id,
      });

      if (!reservation.ok) {
        return NextResponse.json(
          { ok: false, error: reservation.error || "Out of stock." },
          { status: 409 },
        );
      }

      subtotalPkr += variant.pricePkr * item.quantity;
      orderItems.push({
        productId: product._id,
        variantId: variant._id,
        slug: product.slug,
        title: product.title,
        variantLabel: variant.label,
        deliveryType: variant.deliveryType,
        quantity: item.quantity,
        unitPricePkr: variant.pricePkr,
        activationDetails: item.activationDetails || "",
        downloadLimit: product.downloadLimit,
        assignedStockItemIds: reservation.stockItemIds || [],
      });
    }

    // Coupon validation
    let discountPkr = 0;
    let appliedCoupon = "";
    if (parsed.data.couponCode) {
      const coupon = await Coupon.findOne({
        code: parsed.data.couponCode.toUpperCase(),
        isActive: true,
      });
      if (
        coupon &&
        (!coupon.expiresAt || coupon.expiresAt > new Date()) &&
        (coupon.maxUses === 0 || coupon.usedCount < coupon.maxUses) &&
        subtotalPkr >= coupon.minSpendPkr
      ) {
        discountPkr =
          coupon.type === "percent"
            ? Math.round((subtotalPkr * coupon.value) / 100)
            : Math.min(subtotalPkr, coupon.value);
        appliedCoupon = coupon.code;
        await Coupon.updateOne(
          { _id: coupon._id },
          { $inc: { usedCount: 1 }, $addToSet: { usedByUserIds: user.id } },
        );
      }
    }

    const afterDiscount = Math.max(0, subtotalPkr - discountPkr);
    let walletUsedPkr = 0;

    if (parsed.data.useWalletBalance || parsed.data.currency === "WALLET") {
      const freshUser = await User.findById(user.id);
      const balance = freshUser?.walletBalancePkr ?? 0;
      const toDeduct = Math.min(balance, afterDiscount);
      if (toDeduct > 0) {
        const deducted = await User.findOneAndUpdate(
          { _id: user.id, walletBalancePkr: { $gte: toDeduct } },
          { $inc: { walletBalancePkr: -toDeduct } },
          { new: true },
        );
        if (deducted) {
          walletUsedPkr = toDeduct;
          await WalletTransaction.create({
            userId: user.id,
            type: "purchase",
            amountPkr: -toDeduct,
            currency: "WALLET",
            method: "wallet",
            status: "approved",
            note: `Applied to order`,
          });
        }
      }
    }

    const totalPkr = Math.max(0, afterDiscount - walletUsedPkr);
    const paidInFullByWallet = totalPkr === 0;

    const order = await Order.create({
      _id: orderObjectId,
      orderNumber: generateOrderNumber(),
      userId: user.id,
      items: orderItems,
      subtotalPkr,
      discountPkr,
      couponCode: appliedCoupon,
      walletUsedPkr,
      totalPkr,
      currency: paidInFullByWallet ? "WALLET" : parsed.data.currency,
      paymentMethod: paidInFullByWallet ? "wallet" : parsed.data.paymentMethod,
      status: paidInFullByWallet ? "approved" : "pending_payment",
    });

    return NextResponse.json({
      ok: true,
      orderNumber: order.orderNumber,
      orderId: order._id.toString(),
      totalPkr: order.totalPkr,
      status: order.status,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json(
      { ok: false, error: "Checkout failed." },
      { status: 500 },
    );
  }
}
