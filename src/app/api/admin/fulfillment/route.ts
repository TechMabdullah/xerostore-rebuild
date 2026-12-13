import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin, writeAuditLog } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import {
  ActivePlan,
  FulfillmentTask,
  Notification,
  Order,
  Product,
  ProductVariant,
  User,
} from "@/lib/models";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const tasks = await FulfillmentTask.find({ status: { $ne: "delivered" } })
      .sort({ createdAt: 1 })
      .lean();

    const enriched = await Promise.all(
      tasks.map(async (t) => {
        const [order, product, variant] = await Promise.all([
          Order.findById(t.orderId).select("orderNumber").lean(),
          Product.findById(t.productId).select("title").lean(),
          ProductVariant.findById(t.variantId).select("label").lean(),
        ]);
        return {
          id: t._id.toString(),
          orderNumber: order?.orderNumber || "",
          productTitle: product?.title || "",
          variantLabel: variant?.label || "",
          deliveryType: t.deliveryType,
          customerDetails: t.customerDetails,
          status: t.status,
          createdAt: t.createdAt,
        };
      }),
    );

    return NextResponse.json({ ok: true, tasks: enriched });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Failed to load fulfillment queue." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const { taskId, deliveryNote } = (await request.json()) as {
      taskId?: string;
      deliveryNote?: string;
    };

    if (!taskId || !mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ ok: false, error: "Invalid task ID." }, { status: 400 });
    }

    await connectDB();
    const task = await FulfillmentTask.findById(taskId);
    if (!task || task.status === "delivered") {
      return NextResponse.json({ ok: false, error: "Task not found." }, { status: 404 });
    }

    await FulfillmentTask.updateOne(
      { _id: task._id },
      {
        $set: {
          status: "delivered",
          deliveryNote: deliveryNote || "Activated on your account.",
          completedBy: admin.id,
          completedAt: new Date(),
        },
      },
    );

    const [product, variant, user, order] = await Promise.all([
      Product.findById(task.productId).lean(),
      ProductVariant.findById(task.variantId).lean(),
      User.findById(task.userId).lean(),
      Order.findById(task.orderId).lean(),
    ]);

    const durationDays = (variant?.durationMonths || 1) * 30;
    const warrantyDays = variant?.warrantyDays ?? durationDays;
    const now = new Date();

    await ActivePlan.create({
      userId: task.userId,
      orderId: task.orderId,
      productId: task.productId,
      variantId: task.variantId,
      title: product?.title || "Active Plan",
      variantLabel: variant?.label || "",
      deliveryType: task.deliveryType,
      deliveryNote: deliveryNote || "Activated on your account.",
      startDate: now,
      endDate: new Date(now.getTime() + durationDays * 86400_000),
      warrantyEndDate: new Date(now.getTime() + warrantyDays * 86400_000),
      status: "active",
    });

    await Order.updateOne(
      { _id: task.orderId },
      { $set: { status: "delivered" } },
    );

    await Notification.create({
      userId: task.userId,
      type: "order_delivered",
      title: `${product?.title || "Plan"} delivered!`,
      message: deliveryNote || "Your activation is complete.",
      href: "/account/plans",
    });

    if (user?.email) {
      await sendEmail({
        to: user.email,
        subject: `[ZEROKHANN] Order ${order?.orderNumber || ""} Delivered!`,
        html: `<p>Your <strong>${product?.title || "plan"}</strong> has been activated! View it in My Plans.</p>`,
      });
    }

    await writeAuditLog({
      actor: admin,
      action: "fulfillment.delivered",
      targetType: "FulfillmentTask",
      targetId: task._id.toString(),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Fulfillment failed." }, { status: 500 });
  }
}
