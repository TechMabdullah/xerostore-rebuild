import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin, writeAuditLog } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import {
  convertReservationToSale,
  releaseOrderReservations,
} from "@/lib/inventory";
import {
  ActivePlan,
  FulfillmentTask,
  Invoice,
  Notification,
  Order,
  ProductVariant,
  User,
  WalletTransaction,
} from "@/lib/models";
import { createSignedDownloadUrl } from "@/lib/storage";
import { adminReviewPaymentSchema } from "@/lib/validations";

function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ZK-${year}-${rand}`;
}

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const [orders, walletTopups] = await Promise.all([
      Order.find({ status: "proof_submitted" }).sort({ createdAt: 1 }).lean(),
      WalletTransaction.find({ type: "topup", status: "pending" })
        .sort({ createdAt: 1 })
        .lean(),
    ]);

    const orderRows = await Promise.all(
      orders.map(async (o) => {
        let proofUrl = "";
        if (o.proofKey && process.env.SUPABASE_URL) {
          try {
            proofUrl = await createSignedDownloadUrl(o.proofKey, 300);
          } catch {
            proofUrl = "";
          }
        }
        return {
          id: o._id.toString(),
          kind: "order" as const,
          reference: o.orderNumber,
          amountPkr: o.totalPkr,
          method: o.paymentMethod,
          txId: o.txId,
          proofUrl,
          createdAt: o.createdAt,
        };
      }),
    );

    const walletRows = await Promise.all(
      walletTopups.map(async (w) => {
        let proofUrl = "";
        if (w.proofKey && process.env.SUPABASE_URL) {
          try {
            proofUrl = await createSignedDownloadUrl(w.proofKey, 300);
          } catch {
            proofUrl = "";
          }
        }
        return {
          id: w._id.toString(),
          kind: "wallet" as const,
          reference: `TOPUP-${w._id.toString().slice(-6).toUpperCase()}`,
          amountPkr: w.amountPkr,
          method: w.method,
          txId: w.txId,
          proofUrl,
          createdAt: w.createdAt,
        };
      }),
    );

    return NextResponse.json({
      ok: true,
      items: [...orderRows, ...walletRows],
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Failed to load queue." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const payload = (await request.json()) as {
      id?: string;
      kind?: "order" | "wallet";
      action?: "approve" | "reject";
      rejectionReason?: string;
    };

    const parsed = adminReviewPaymentSchema.safeParse({
      action: payload.action,
      rejectionReason: payload.rejectionReason,
    });

    if (!parsed.success || !payload.id || !mongoose.Types.ObjectId.isValid(payload.id)) {
      return NextResponse.json({ ok: false, error: "Invalid review request." }, { status: 400 });
    }

    await connectDB();

    if (payload.kind === "wallet") {
      const tx = await WalletTransaction.findById(payload.id);
      if (!tx || tx.status !== "pending") {
        return NextResponse.json({ ok: false, error: "Top-up not found." }, { status: 404 });
      }

      if (parsed.data.action === "approve") {
        await WalletTransaction.updateOne(
          { _id: tx._id },
          { $set: { status: "approved", reviewedBy: admin.id, reviewedAt: new Date() } },
        );
        await User.updateOne(
          { _id: tx.userId },
          { $inc: { walletBalancePkr: tx.amountPkr } },
        );
        await Notification.create({
          userId: tx.userId,
          type: "wallet_approved",
          title: `Wallet credited: Rs ${tx.amountPkr.toLocaleString()}`,
          href: "/account/wallet",
        });
      } else {
        await WalletTransaction.updateOne(
          { _id: tx._id },
          {
            $set: {
              status: "rejected",
              rejectionReason: parsed.data.rejectionReason || "Proof rejected",
              reviewedBy: admin.id,
              reviewedAt: new Date(),
            },
          },
        );
      }

      await writeAuditLog({
        actor: admin,
        action: `wallet.${parsed.data.action}`,
        targetType: "WalletTransaction",
        targetId: tx._id.toString(),
      });

      return NextResponse.json({ ok: true });
    }

    // Order payment review
    const order = await Order.findById(payload.id);
    if (!order || order.status !== "proof_submitted") {
      return NextResponse.json({ ok: false, error: "Order not in reviewable state." }, { status: 404 });
    }

    const buyer = await User.findById(order.userId).lean();

    if (parsed.data.action === "approve") {
      await convertReservationToSale({ orderId: order._id, actorId: admin.id });

      let needsManualFulfillment = false;
      for (const item of order.items) {
        const variant = await ProductVariant.findById(item.variantId).lean();
        const durationDays = (variant?.durationMonths || 1) * 30;
        const warrantyDays = variant?.warrantyDays ?? durationDays;
        const now = new Date();
        const endDate = new Date(now.getTime() + durationDays * 86400_000);
        const warrantyEndDate = new Date(now.getTime() + warrantyDays * 86400_000);

        if (
          item.deliveryType === "own_account_activation" ||
          item.deliveryType === "invite_link"
        ) {
          needsManualFulfillment = true;
          await FulfillmentTask.create({
            orderId: order._id,
            userId: order.userId,
            productId: item.productId,
            variantId: item.variantId,
            deliveryType: item.deliveryType,
            customerDetails: item.activationDetails || buyer?.email || "",
            status: "pending",
          });
        } else {
          await ActivePlan.create({
            userId: order.userId,
            orderId: order._id,
            productId: item.productId,
            variantId: item.variantId,
            title: item.title,
            variantLabel: item.variantLabel,
            deliveryType: item.deliveryType,
            stockItemId: item.assignedStockItemIds?.[0] || null,
            startDate: now,
            endDate,
            warrantyEndDate,
            status: "active",
          });
        }
      }

      const nextStatus = needsManualFulfillment ? "approved" : "delivered";
      await Order.updateOne(
        { _id: order._id },
        {
          $set: {
            status: nextStatus,
            reviewedBy: admin.id,
            reviewedAt: new Date(),
          },
        },
      );

      // Generate numbered Invoice record
      const invoiceNumber = generateInvoiceNumber();
      await Invoice.create({
        invoiceNumber,
        orderId: order._id,
        userId: order.userId,
        issuedAt: new Date(),
        snapshot: {
          invoiceNumber,
          orderNumber: order.orderNumber,
          issuedAt: new Date().toLocaleDateString(),
          customerName: buyer?.name || "Customer",
          customerEmail: buyer?.email || "",
          paymentMethod: order.paymentMethod,
          txId: order.txId,
          subtotalPkr: order.subtotalPkr,
          discountPkr: order.discountPkr,
          walletUsedPkr: order.walletUsedPkr,
          totalPkr: order.totalPkr,
          items: order.items.map((i) => ({
            title: i.title,
            variantLabel: i.variantLabel,
            quantity: i.quantity,
            unitPricePkr: i.unitPricePkr,
          })),
        },
      });

      await Notification.create({
        userId: order.userId,
        type: nextStatus === "delivered" ? "order_delivered" : "payment_approved",
        title: `Order ${order.orderNumber} approved`,
        message: needsManualFulfillment
          ? "Activation queued for fulfillment."
          : "Your plan is ready in My Plans!",
        href: "/account/plans",
      });

      if (buyer?.email) {
        await sendEmail({
          to: buyer.email,
          subject: `[ZEROKHANN] Payment Approved — ${order.orderNumber}`,
          html: `<p>Your payment for <strong>${order.orderNumber}</strong> has been approved! Invoice <strong>${invoiceNumber}</strong> is ready in your account.</p>`,
        });
      }
    } else {
      const reason = parsed.data.rejectionReason || "Payment could not be verified.";
      await releaseOrderReservations({
        orderId: order._id,
        actorId: admin.id,
        reason,
      });
      await Order.updateOne(
        { _id: order._id },
        {
          $set: {
            status: "rejected",
            rejectionReason: reason,
            reviewedBy: admin.id,
            reviewedAt: new Date(),
          },
        },
      );
      await Notification.create({
        userId: order.userId,
        type: "payment_rejected",
        title: `Order ${order.orderNumber} rejected`,
        message: reason,
        href: `/orders/${order.orderNumber}`,
      });
      if (buyer?.email) {
        await sendEmail({
          to: buyer.email,
          subject: `[ZEROKHANN] Payment Rejected — ${order.orderNumber}`,
          html: `<p>Your payment for <strong>${order.orderNumber}</strong> was rejected: ${reason}</p>`,
        });
      }
    }

    await writeAuditLog({
      actor: admin,
      action: `order.${parsed.data.action}`,
      targetType: "Order",
      targetId: order._id.toString(),
      metadata: { orderNumber: order.orderNumber },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Review action failed." }, { status: 500 });
  }
}
