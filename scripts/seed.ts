import "dotenv/config";
import { connectDB } from "../src/lib/db";
import { FALLBACK_CATALOG } from "../src/lib/catalog-types";
import { encryptSecret } from "../src/lib/crypto";
import {
  Product,
  ProductVariant,
  StockItem,
  StoreSettings,
} from "../src/lib/models";

async function seed() {
  await connectDB();

  await StoreSettings.findOneAndUpdate(
    { key: "default" },
    {
      $setOnInsert: {
        key: "default",
        storeName: "ZEROKHANN",
        supportEmail: "hello@zerokhann.com",
      },
    },
    { upsert: true },
  );

  for (const item of FALLBACK_CATALOG) {
    const product = await Product.findOneAndUpdate(
      { slug: item.slug },
      {
        $setOnInsert: {
          slug: item.slug,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          category: item.category,
          galleryImages: [item.image],
          whatsIncluded: item.whatsIncluded,
          deliveryTimeLabel: item.deliveryTimeLabel,
          warrantyPolicy: item.warrantyPolicy,
          replacementRules: item.replacementRules,
          isPublished: true,
        },
      },
      { upsert: true, new: true },
    );

    if (!product) continue;

    for (const v of item.variants) {
      const variant = await ProductVariant.findOneAndUpdate(
        { productId: product._id, label: v.label },
        {
          $setOnInsert: {
            productId: product._id,
            label: v.label,
            durationMonths: v.durationMonths,
            accountType: v.accountType,
            deliveryType: v.deliveryType,
            region: v.region,
            pricePkr: v.pricePkr,
            priceUsd: v.priceUsd,
            warrantyDays: v.warrantyDays,
            lowStockThreshold: v.lowStockThreshold,
            isBestValue: v.isBestValue,
            isActive: true,
          },
        },
        { upsert: true, new: true },
      );

      if (
        variant &&
        v.deliveryType === "instant_stock" &&
        v.availableStock > 0 &&
        process.env.LICENSE_ENCRYPTION_KEY
      ) {
        const existingCount = await StockItem.countDocuments({
          variantId: variant._id,
        });
        if (existingCount === 0) {
          const sampleEnc = encryptSecret(`DEMO-KEY-${item.slug.toUpperCase()}-001`);
          await StockItem.create({
            productId: product._id,
            variantId: variant._id,
            encryptedPayload: sampleEnc.encryptedKey,
            iv: sampleEnc.iv,
            authTag: sampleEnc.authTag,
            batchLabel: "initial-seed",
            slotCapacity: v.accountType === "shared_slot" ? 4 : 1,
            slotsUsed: 0,
            status: "available",
          });
        }
      }
    }
  }

  console.log("ZEROKHANN seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
