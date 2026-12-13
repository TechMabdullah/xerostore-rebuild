import type mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import {
  Notification,
  Order,
  Product,
  ProductVariant,
  StockItem,
  StockMovement,
  StockReservation,
  User,
} from "@/lib/models";

const RESERVATION_TTL_MINUTES = 45;

/**
 * Releases expired active stock reservations lazily on read or during scheduled cleanup.
 */
export async function releaseExpiredReservations(): Promise<number> {
  await connectDB();
  const now = new Date();
  const expired = await StockReservation.find({
    status: "active",
    expiresAt: { $lte: now },
  });

  let releasedCount = 0;

  for (const res of expired) {
    const updated = await StockReservation.findOneAndUpdate(
      { _id: res._id, status: "active" },
      { $set: { status: "released" } },
      { new: true },
    );
    if (!updated) continue;

    for (const itemId of res.stockItemIds) {
      const item = await StockItem.findById(itemId);
      if (!item) continue;
      const nextSlotsUsed = Math.max(0, item.slotsUsed - 1);
      await StockItem.updateOne(
        { _id: item._id },
        {
          $set: {
            slotsUsed: nextSlotsUsed,
            status: nextSlotsUsed < item.slotCapacity ? "available" : item.status,
          },
          $pull: { assignedOrderIds: res.orderId },
        },
      );
    }

    await StockMovement.create({
      productId: res.productId,
      variantId: res.variantId,
      type: "release",
      delta: res.quantity,
      note: `Expired reservation released for order ${res.orderId.toString()}`,
    });

    await Order.updateOne(
      { _id: res.orderId, status: "pending_payment" },
      { $set: { status: "expired" } },
    );

    releasedCount += 1;
  }

  return releasedCount;
}

/**
 * Atomically reserves a stock item or shared slot for a variant at checkout.
 */
export async function reserveStockAtomically(params: {
  orderId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  variantId: mongoose.Types.ObjectId;
  quantity: number;
  actorId: mongoose.Types.ObjectId;
}): Promise<{ ok: boolean; error?: string; stockItemIds?: mongoose.Types.ObjectId[] }> {
  await connectDB();
  await releaseExpiredReservations();

  const variant = await ProductVariant.findById(params.variantId);
  if (!variant || !variant.isActive) {
    return { ok: false, error: "Selected plan variant is unavailable." };
  }

  const expiresAt = new Date(
    Date.now() + RESERVATION_TTL_MINUTES * 60 * 1000,
  );

  // Own-account activation, invite link, or downloadable file do not consume pre-loaded StockItems
  if (variant.deliveryType !== "instant_stock") {
    await StockReservation.create({
      orderId: params.orderId,
      productId: params.productId,
      variantId: params.variantId,
      quantity: params.quantity,
      stockItemIds: [],
      expiresAt,
      status: "active",
    });
    return { ok: true, stockItemIds: [] };
  }

  // instant_stock: atomically claim slots from available StockItems
  const claimedIds: mongoose.Types.ObjectId[] = [];
  for (let i = 0; i < params.quantity; i++) {
    const claimed = await StockItem.findOneAndUpdate(
      {
        variantId: params.variantId,
        status: "available",
        $expr: { $lt: ["$slotsUsed", "$slotCapacity"] },
      },
      {
        $inc: { slotsUsed: 1 },
        $push: { assignedOrderIds: params.orderId },
      },
      { new: true },
    );

    if (!claimed) {
      // Roll back claimed slots for this checkout attempt
      for (const rollbackId of claimedIds) {
        const doc = await StockItem.findById(rollbackId);
        if (doc) {
          await StockItem.updateOne(
            { _id: rollbackId },
            {
              $set: {
                slotsUsed: Math.max(0, doc.slotsUsed - 1),
                status: "available",
              },
              $pull: { assignedOrderIds: params.orderId },
            },
          );
        }
      }
      return { ok: false, error: "Out of stock for this plan variant." };
    }

    if (claimed.slotsUsed >= claimed.slotCapacity) {
      await StockItem.updateOne(
        { _id: claimed._id },
        { $set: { status: "reserved" } },
      );
    }

    claimedIds.push(claimed._id);
  }

  await StockReservation.create({
    orderId: params.orderId,
    productId: params.productId,
    variantId: params.variantId,
    quantity: params.quantity,
    stockItemIds: claimedIds,
    expiresAt,
    status: "active",
  });

  await StockMovement.create({
    productId: params.productId,
    variantId: params.variantId,
    type: "reserve",
    delta: -params.quantity,
    actorId: params.actorId,
    note: `Reserved ${params.quantity} unit/slot(s) for order ${params.orderId.toString()}`,
  });

  return { ok: true, stockItemIds: claimedIds };
}

/**
 * Converts active reservations into permanent sales on payment approval.
 */
export async function convertReservationToSale(params: {
  orderId: mongoose.Types.ObjectId;
  actorId: mongoose.Types.ObjectId;
}): Promise<void> {
  await connectDB();
  const reservations = await StockReservation.find({
    orderId: params.orderId,
    status: "active",
  });

  for (const res of reservations) {
    await StockReservation.updateOne(
      { _id: res._id },
      { $set: { status: "converted" } },
    );

    for (const itemId of res.stockItemIds) {
      const item = await StockItem.findById(itemId);
      if (item && item.slotsUsed >= item.slotCapacity) {
        await StockItem.updateOne(
          { _id: item._id },
          { $set: { status: "sold" } },
        );
      }
    }

    await StockMovement.create({
      productId: res.productId,
      variantId: res.variantId,
      type: "sale",
      delta: -res.quantity,
      actorId: params.actorId,
      note: `Payment approved for order ${params.orderId.toString()}`,
    });

    await checkAndAlertLowStock(res.productId, res.variantId);
  }
}

/**
 * Releases reservations when an order is rejected or cancelled.
 */
export async function releaseOrderReservations(params: {
  orderId: mongoose.Types.ObjectId;
  actorId: mongoose.Types.ObjectId;
  reason: string;
}): Promise<void> {
  await connectDB();
  const reservations = await StockReservation.find({
    orderId: params.orderId,
    status: "active",
  });

  for (const res of reservations) {
    await StockReservation.updateOne(
      { _id: res._id },
      { $set: { status: "released" } },
    );

    for (const itemId of res.stockItemIds) {
      const item = await StockItem.findById(itemId);
      if (!item) continue;
      await StockItem.updateOne(
        { _id: item._id },
        {
          $set: {
            slotsUsed: Math.max(0, item.slotsUsed - 1),
            status: "available",
          },
          $pull: { assignedOrderIds: params.orderId },
        },
      );
    }

    await StockMovement.create({
      productId: res.productId,
      variantId: res.variantId,
      type: "release",
      delta: res.quantity,
      actorId: params.actorId,
      note: `Released: ${params.reason}`,
    });
  }
}

async function checkAndAlertLowStock(
  productId: mongoose.Types.ObjectId,
  variantId: mongoose.Types.ObjectId,
) {
  const variant = await ProductVariant.findById(variantId).lean();
  if (!variant || variant.deliveryType !== "instant_stock") return;

  const availableSlots = await StockItem.aggregate<{ total: number }>([
    { $match: { variantId, status: "available" } },
    {
      $project: {
        remaining: { $subtract: ["$slotCapacity", "$slotsUsed"] },
      },
    },
    { $group: { _id: null, total: { $sum: "$remaining" } } },
  ]);

  const remaining = availableSlots[0]?.total ?? 0;
  if (remaining <= variant.lowStockThreshold) {
    const product = await Product.findById(productId).select("title").lean();
    const adminEmail = process.env.ADMIN_ALERT_EMAIL || process.env.GMAIL_USER;
    if (adminEmail) {
      await sendEmail({
        to: adminEmail,
        subject: `[ZEROKHANN] Low Stock Alert: ${product?.title || "Plan"} (${variant.label})`,
        html: `<p><strong>${product?.title || "Product"} — ${variant.label}</strong> has <strong>${remaining}</strong> slot(s) remaining.</p>`,
      });
    }

    const admins = await User.find({ role: "admin" }).select("_id").lean();
    if (admins.length > 0) {
      await Notification.insertMany(
        admins.map((a) => ({
          userId: a._id,
          type: "low_stock",
          title: `Low stock: ${product?.title || "Plan"} (${variant.label})`,
          message: `${remaining} slot(s) remaining`,
          href: "/admin/inventory",
        })),
      );
    }
  }
}
