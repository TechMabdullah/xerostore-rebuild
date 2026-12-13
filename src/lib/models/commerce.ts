import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const orderItemSchema = new Schema(
  {
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: { type: Schema.Types.ObjectId, ref: "ProductVariant", required: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    variantLabel: { type: String, required: true },
    deliveryType: {
      type: String,
      enum: ["instant_stock", "own_account_activation", "invite_link", "downloadable_file"],
      required: true,
    },
    quantity: { type: Number, required: true, min: 1 },
    unitPricePkr: { type: Number, required: true, min: 0 },
    activationDetails: { type: String, default: "" }, // e.g. customer email/username for own-account activation
    downloadCount: { type: Number, default: 0 },
    downloadLimit: { type: Number, default: 5 },
    downloadExpiresAt: { type: Date, default: null },
    assignedStockItemIds: [{ type: Schema.Types.ObjectId, ref: "StockItem" }],
  },
  { _id: true },
);

const orderSchema = new Schema(
  {
    orderNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [orderItemSchema],
    subtotalPkr: { type: Number, required: true, min: 0 },
    discountPkr: { type: Number, default: 0, min: 0 },
    couponCode: { type: String, default: "" },
    walletUsedPkr: { type: Number, default: 0, min: 0 },
    totalPkr: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["PKR", "CRYPTO", "WALLET"], default: "PKR" },
    paymentMethod: { type: String, default: "jazzcash" },
    txId: { type: String, default: "" },
    proofKey: { type: String, default: "" },
    status: {
      type: String,
      enum: [
        "pending_payment",
        "proof_submitted",
        "approved",
        "delivered",
        "rejected",
        "expired",
      ],
      default: "pending_payment",
      index: true,
    },
    rejectionReason: { type: String, default: "" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
    reminderCount: { type: Number, default: 0 },
    lastReminderAt: { type: Date, default: null },
    abandonedReminderSent: { type: Boolean, default: false },
    reviewRequestSent: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const activePlanSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: { type: Schema.Types.ObjectId, ref: "ProductVariant", required: true },
    title: { type: String, required: true },
    variantLabel: { type: String, required: true },
    deliveryType: {
      type: String,
      enum: ["instant_stock", "own_account_activation", "invite_link", "downloadable_file"],
      required: true,
    },
    stockItemId: { type: Schema.Types.ObjectId, ref: "StockItem", default: null },
    deliveryNote: { type: String, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true, index: true },
    warrantyEndDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ["active", "expiring_soon", "expired", "replaced"],
      default: "active",
      index: true,
    },
    renewalRemindersSent: { type: Number, default: 0 }, // tracks 7d, 3d, 1d, expired
  },
  { timestamps: true },
);

const fulfillmentTaskSchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    variantId: { type: Schema.Types.ObjectId, ref: "ProductVariant", required: true },
    deliveryType: {
      type: String,
      enum: ["own_account_activation", "invite_link"],
      required: true,
    },
    customerDetails: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "needs_info", "delivered"],
      default: "pending",
      index: true,
    },
    deliveryNote: { type: String, default: "" },
    completedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const replacementRequestSchema = new Schema(
  {
    activePlanId: {
      type: Schema.Types.ObjectId,
      ref: "ActivePlan",
      required: true,
      index: true,
    },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
    ticketId: { type: Schema.Types.ObjectId, ref: "Ticket", default: null },
    reason: { type: String, required: true },
    proofKey: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    adminNote: { type: String, default: "" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const invoiceSchema = new Schema(
  {
    invoiceNumber: { type: String, required: true, unique: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    pdfStorageKey: { type: String, default: "" },
    issuedAt: { type: Date, default: Date.now },
    snapshot: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true },
);

const couponSchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: { type: Number, required: true, min: 1 },
    minSpendPkr: { type: Number, default: 0, min: 0 },
    applicableProductIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    maxUses: { type: Number, default: 0 },
    usedCount: { type: Number, default: 0 },
    singleUsePerUser: { type: Boolean, default: false },
    usedByUserIds: [{ type: Schema.Types.ObjectId, ref: "User" }],
    expiresAt: { type: Date, default: null },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type OrderDoc = InferSchemaType<typeof orderSchema>;
export type ActivePlanDoc = InferSchemaType<typeof activePlanSchema>;
export type FulfillmentTaskDoc = InferSchemaType<typeof fulfillmentTaskSchema>;
export type ReplacementRequestDoc = InferSchemaType<typeof replacementRequestSchema>;
export type InvoiceDoc = InferSchemaType<typeof invoiceSchema>;
export type CouponDoc = InferSchemaType<typeof couponSchema>;

export const Order: Model<OrderDoc> =
  mongoose.models.Order || mongoose.model("Order", orderSchema);

export const ActivePlan: Model<ActivePlanDoc> =
  mongoose.models.ActivePlan || mongoose.model("ActivePlan", activePlanSchema);

export const FulfillmentTask: Model<FulfillmentTaskDoc> =
  mongoose.models.FulfillmentTask ||
  mongoose.model("FulfillmentTask", fulfillmentTaskSchema);

export const ReplacementRequest: Model<ReplacementRequestDoc> =
  mongoose.models.ReplacementRequest ||
  mongoose.model("ReplacementRequest", replacementRequestSchema);

export const Invoice: Model<InvoiceDoc> =
  mongoose.models.Invoice || mongoose.model("Invoice", invoiceSchema);

export const Coupon: Model<CouponDoc> =
  mongoose.models.Coupon || mongoose.model("Coupon", couponSchema);
