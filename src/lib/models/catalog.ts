import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const productSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    title: { type: String, required: true },
    subtitle: { type: String, default: "" },
    description: { type: String, required: true },
    category: { type: String, required: true, index: true },
    galleryImages: [{ type: String }],
    whatsIncluded: [{ type: String }],
    deliveryTimeLabel: { type: String, default: "Instant – 15 mins" },
    warrantyPolicy: { type: String, default: "Full duration replacement warranty" },
    replacementRules: {
      type: String,
      default: "Free replacement within warranty upon screenshot verification.",
    },
    r2FileKey: { type: String, default: "" }, // Supabase private bucket key for downloadable products
    downloadLimit: { type: Number, default: 5, min: 1 },
    downloadExpiryDays: { type: Number, default: 30, min: 1 },
    changelog: [
      {
        version: { type: String, required: true },
        notes: { type: String, required: true },
        releasedAt: { type: Date, default: Date.now },
      },
    ],
    launchAt: { type: Date, default: null },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

const productVariantSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    label: { type: String, required: true }, // e.g. "1 Month — Shared Slot"
    durationMonths: { type: Number, required: true, min: 1 },
    accountType: {
      type: String,
      enum: ["private_account", "shared_slot", "own_account_activation", "key_or_code"],
      required: true,
    },
    deliveryType: {
      type: String,
      enum: ["instant_stock", "own_account_activation", "invite_link", "downloadable_file"],
      required: true,
    },
    region: { type: String, default: "Global" },
    pricePkr: { type: Number, required: true, min: 0 },
    priceUsd: { type: Number, required: true, min: 0 },
    warrantyDays: { type: Number, default: 30, min: 0 },
    lowStockThreshold: { type: Number, default: 5, min: 0 },
    isBestValue: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const stockItemSchema = new Schema(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
      index: true,
    },
    encryptedPayload: { type: String, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    batchLabel: { type: String, default: "default" },
    slotCapacity: { type: Number, default: 1, min: 1 },
    slotsUsed: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ["available", "reserved", "sold", "faulty", "revoked"],
      default: "available",
      index: true,
    },
    assignedOrderIds: [{ type: Schema.Types.ObjectId, ref: "Order" }],
  },
  { timestamps: true },
);

const stockReservationSchema = new Schema(
  {
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: {
      type: Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    stockItemIds: [{ type: Schema.Types.ObjectId, ref: "StockItem" }],
    expiresAt: { type: Date, required: true, index: true },
    status: {
      type: String,
      enum: ["active", "converted", "released"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true },
);

const stockMovementSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    variantId: { type: Schema.Types.ObjectId, ref: "ProductVariant", default: null },
    stockItemId: { type: Schema.Types.ObjectId, ref: "StockItem", default: null },
    type: {
      type: String,
      enum: ["restock", "sale", "reserve", "release", "adjustment", "faulty", "replacement", "revoke"],
      required: true,
    },
    delta: { type: Number, required: true },
    actorId: { type: Schema.Types.ObjectId, ref: "User", default: null },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

const waitlistSchema = new Schema(
  {
    variantId: {
      type: Schema.Types.ObjectId,
      ref: "ProductVariant",
      required: true,
      index: true,
    },
    email: { type: String, required: true, lowercase: true, trim: true },
    notified: { type: Boolean, default: false },
  },
  { timestamps: true },
);
waitlistSchema.index({ variantId: 1, email: 1 }, { unique: true });

const reviewSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: "" },
    body: { type: String, required: true },
    verifiedBuyer: { type: Boolean, default: false },
    helpfulVotes: { type: Number, default: 0 },
    isApproved: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof productSchema>;
export type ProductVariantDoc = InferSchemaType<typeof productVariantSchema>;
export type StockItemDoc = InferSchemaType<typeof stockItemSchema>;
export type StockReservationDoc = InferSchemaType<typeof stockReservationSchema>;
export type StockMovementDoc = InferSchemaType<typeof stockMovementSchema>;

export const Product: Model<ProductDoc> =
  mongoose.models.Product || mongoose.model("Product", productSchema);

export const ProductVariant: Model<ProductVariantDoc> =
  mongoose.models.ProductVariant ||
  mongoose.model("ProductVariant", productVariantSchema);

export const StockItem: Model<StockItemDoc> =
  mongoose.models.StockItem || mongoose.model("StockItem", stockItemSchema);

export const StockReservation: Model<StockReservationDoc> =
  mongoose.models.StockReservation ||
  mongoose.model("StockReservation", stockReservationSchema);

export const StockMovement: Model<StockMovementDoc> =
  mongoose.models.StockMovement ||
  mongoose.model("StockMovement", stockMovementSchema);

export const Waitlist =
  mongoose.models.Waitlist || mongoose.model("Waitlist", waitlistSchema);

export const Review =
  mongoose.models.Review || mongoose.model("Review", reviewSchema);
