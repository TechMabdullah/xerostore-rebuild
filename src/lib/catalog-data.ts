import { connectDB } from "@/lib/db";
import { Product, ProductVariant, StockItem } from "@/lib/models";
import {
  FALLBACK_CATALOG,
  type CatalogProduct,
  type CatalogVariant,
} from "@/lib/catalog-types";

export { FALLBACK_CATALOG, type CatalogProduct, type CatalogVariant };

/**
 * Loads published products + variants + live slot counts from MongoDB when configured,
 * falling back to FALLBACK_CATALOG so the storefront works out of the box.
 */
export async function getCatalogProducts(): Promise<CatalogProduct[]> {
  if (!process.env.MONGODB_URI) {
    return FALLBACK_CATALOG;
  }

  try {
    await connectDB();
    const docs = await Product.find({ isPublished: true }).lean();
    if (!docs || docs.length === 0) {
      return FALLBACK_CATALOG;
    }

    const result: CatalogProduct[] = [];
    for (const p of docs) {
      const variants = await ProductVariant.find({
        productId: p._id,
        isActive: true,
      })
        .sort({ pricePkr: 1 })
        .lean();

      const mappedVariants: CatalogVariant[] = [];
      for (const v of variants) {
        let availableStock = -1;
        if (v.deliveryType === "instant_stock") {
          const agg = await StockItem.aggregate<{ total: number }>([
            { $match: { variantId: v._id, status: "available" } },
            {
              $project: {
                remaining: { $subtract: ["$slotCapacity", "$slotsUsed"] },
              },
            },
            { $group: { _id: null, total: { $sum: "$remaining" } } },
          ]);
          availableStock = agg[0]?.total ?? 0;
        }

        mappedVariants.push({
          id: v._id.toString(),
          label: v.label,
          durationMonths: v.durationMonths,
          accountType: v.accountType,
          deliveryType: v.deliveryType,
          region: v.region,
          pricePkr: v.pricePkr,
          priceUsd: v.priceUsd,
          warrantyDays: v.warrantyDays,
          availableStock,
          lowStockThreshold: v.lowStockThreshold,
          isBestValue: v.isBestValue,
        });
      }

      result.push({
        id: p._id.toString(),
        slug: p.slug,
        title: p.title,
        subtitle: p.subtitle || "",
        description: p.description,
        category: p.category,
        image: p.galleryImages?.[0] || "/assets/new/product-obsidian.svg",
        deliveryTimeLabel: p.deliveryTimeLabel,
        warrantyPolicy: p.warrantyPolicy,
        replacementRules: p.replacementRules,
        whatsIncluded: p.whatsIncluded || [],
        variants: mappedVariants,
      });
    }

    return result;
  } catch {
    return FALLBACK_CATALOG;
  }
}

export async function getCatalogProductBySlug(
  slug: string,
): Promise<CatalogProduct | null> {
  const all = await getCatalogProducts();
  return all.find((p) => p.slug === slug) ?? null;
}
