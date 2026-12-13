import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin, writeAuditLog } from "@/lib/auth";
import { encryptSecret } from "@/lib/crypto";
import { connectDB } from "@/lib/db";
import {
  Product,
  ProductVariant,
  StockItem,
  StockMovement,
} from "@/lib/models";

export async function GET() {
  try {
    await requireAdmin();
    await connectDB();

    const variants = await ProductVariant.find().lean();
    const rows = await Promise.all(
      variants.map(async (v) => {
        const [product, availableSlots] = await Promise.all([
          Product.findById(v.productId).select("title").lean(),
          StockItem.aggregate<{ total: number }>([
            { $match: { variantId: v._id, status: "available" } },
            {
              $project: {
                remaining: { $subtract: ["$slotCapacity", "$slotsUsed"] },
              },
            },
            { $group: { _id: null, total: { $sum: "$remaining" } } },
          ]),
        ]);
        return {
          variantId: v._id.toString(),
          productId: v.productId.toString(),
          productTitle: product?.title || "Product",
          label: v.label,
          deliveryType: v.deliveryType,
          availableSlots: availableSlots[0]?.total ?? 0,
          lowStockThreshold: v.lowStockThreshold,
        };
      }),
    );

    return NextResponse.json({ ok: true, variants: rows });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Failed to load inventory." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const { variantId, batchLabel, slotCapacity, lines } = (await request.json()) as {
      variantId?: string;
      batchLabel?: string;
      slotCapacity?: number;
      lines?: string[];
    };

    if (!variantId || !mongoose.Types.ObjectId.isValid(variantId) || !Array.isArray(lines)) {
      return NextResponse.json({ ok: false, error: "Invalid restock payload." }, { status: 400 });
    }

    await connectDB();
    const variant = await ProductVariant.findById(variantId);
    if (!variant) {
      return NextResponse.json({ ok: false, error: "Variant not found." }, { status: 404 });
    }

    const cleanLines = Array.from(
      new Set(lines.map((l) => l.trim()).filter((l) => l.length > 0)),
    );

    const docs = cleanLines.map((line) => {
      const enc = encryptSecret(line);
      return {
        productId: variant.productId,
        variantId: variant._id,
        encryptedPayload: enc.encryptedKey,
        iv: enc.iv,
        authTag: enc.authTag,
        batchLabel: batchLabel?.trim() || "manual-import",
        slotCapacity: Math.max(1, slotCapacity || 1),
        slotsUsed: 0,
        status: "available" as const,
      };
    });

    if (docs.length > 0) {
      await StockItem.insertMany(docs);
      await StockMovement.create({
        productId: variant.productId,
        variantId: variant._id,
        type: "restock",
        delta: docs.length * Math.max(1, slotCapacity || 1),
        actorId: admin.id,
        note: `Imported ${docs.length} unit(s) in batch ${batchLabel || "manual-import"}`,
      });
    }

    await writeAuditLog({
      actor: admin,
      action: "inventory.restock_csv",
      targetType: "ProductVariant",
      targetId: variant._id.toString(),
      metadata: { count: docs.length, batchLabel },
    });

    return NextResponse.json({ ok: true, importedCount: docs.length });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Restock failed." }, { status: 500 });
  }
}
