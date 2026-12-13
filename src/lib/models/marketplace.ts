import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const categorySchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    artworkKey: { type: String, default: "" },
    iconName: { type: String, default: "Sparkles" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const brandSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    name: { type: String, required: true },
    logoKey: { type: String, default: "" },
    description: { type: String, default: "" },
    isPopular: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const planSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    categoryId: { type: Schema.Types.ObjectId, ref: "Category", required: true, index: true },
    brandId: { type: Schema.Types.ObjectId, ref: "Brand", required: true, index: true },
    name: { type: String, required: true },
    durationMonths: { type: Number, required: true, min: 1 },
    format: {
      type: String,
      enum: ["full_account", "api_key_only", "own_account", "shared_slot", "key_or_code"],
      required: true,
    },
    deliveryType: {
      type: String,
      enum: ["instant_stock", "supplier_api", "manual"],
      required: true,
    },
    deliveryTimeLabel: { type: String, default: "Instant – 15 mins" },
    seatsOrSlots: { type: Number, default: 1, min: 1 },
    region: { type: String, default: "Global" },
    pricePkr: { type: Number, required: true, min: 0 },
    warrantyDays: { type: Number, default: 30, min: 0 }, // Admin-configured per plan
    includes: [{ type: String }],
    requirements: [{ type: String }],
    notes: { type: String, default: "" },
    rawSupplierNote: { type: String, default: "" },
    status: { type: String, enum: ["active", "draft", "archived"], default: "active", index: true },
    featured: { type: Boolean, default: false },
    sort: { type: Number, default: 0 },
    supplierCode: { type: String, default: "" },
  },
  { timestamps: true },
);

const walletSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
    balancePkr: { type: Number, default: 0, min: 0 },
    currency: { type: String, default: "PKR" },
  },
  { timestamps: true },
);

const walletLedgerSchema = new Schema(
  {
    walletId: { type: Schema.Types.ObjectId, ref: "Wallet", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amountPkr: { type: Number, required: true, min: 1 },
    direction: { type: String, enum: ["credit", "debit"], required: true },
    reason: {
      type: String,
      enum: ["deposit", "purchase", "refund", "referral", "adjustment", "migration"],
      required: true,
    },
    referenceId: { type: String, default: "" },
    idempotencyKey: { type: String, required: true, unique: true, index: true },
    balanceAfterPkr: { type: Number, required: true, min: 0 },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

const paymentMethodSchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    type: { type: String, enum: ["local", "usdt"], required: true },
    label: { type: String, required: true },
    accountTitle: { type: String, default: "" },
    accountNumber: { type: String, default: "" },
    iban: { type: String, default: "" },
    binancePayId: { type: String, default: "" },
    trc20Address: { type: String, default: "" },
    instructions: { type: String, default: "" },
    minPkr: { type: Number, default: 500 },
    maxPkr: { type: Number, default: 500000 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const depositSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    amountPkr: { type: Number, required: true, min: 100 },
    methodId: { type: Schema.Types.ObjectId, ref: "PaymentMethod", required: true },
    methodCode: { type: String, required: true },
    fxRateUsed: { type: Number, required: true },
    usdtEquivalent: { type: Number, default: 0 },
    txId: { type: String, required: true, trim: true },
    proofFileKey: { type: String, required: true },
    proofHash: { type: String, required: true, index: true }, // SHA-256 duplicate check
    status: {
      type: String,
      enum: ["submitted", "under_review", "approved", "rejected", "needs_info"],
      default: "submitted",
      index: true,
    },
    flaggedDuplicate: { type: Boolean, default: false },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
    reason: { type: String, default: "" },
  },
  { timestamps: true },
);
depositSchema.index({ methodCode: 1, txId: 1 }, { unique: true });

const deliverySchema = new Schema(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    orderItemId: { type: Schema.Types.ObjectId, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    encryptedPayload: { type: String, required: true },
    iv: { type: String, required: true },
    authTag: { type: String, required: true },
    revealLog: [
      {
        revealedAt: { type: Date, default: Date.now },
        ip: { type: String, default: "" },
      },
    ],
    deliveredAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

const subscriptionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    planId: { type: Schema.Types.ObjectId, ref: "Plan", required: true },
    planName: { type: String, required: true },
    brandName: { type: String, default: "" },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true, index: true },
    warrantyEndDate: { type: Date, required: true },
    renewalSourceOrderId: { type: Schema.Types.ObjectId, ref: "Order", default: null },
    status: {
      type: String,
      enum: ["active", "expiring_soon", "expired", "replaced"],
      default: "active",
      index: true,
    },
    reminderStage: { type: Number, default: 0 }, // 0, 1(7d), 2(3d), 3(1d), 4(expired)
  },
  { timestamps: true },
);

const referralSchema = new Schema(
  {
    referrerUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    refereeUserId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    rewardPkr: { type: Number, default: 200 },
    status: { type: String, enum: ["pending", "credited", "blocked"], default: "pending" },
    creditedOrderId: { type: Schema.Types.ObjectId, ref: "Order", default: null },
  },
  { timestamps: true },
);

const fxRateSchema = new Schema(
  {
    pair: { type: String, required: true, unique: true, default: "PKR_USD" },
    rate: { type: Number, required: true, default: 278 },
    source: { type: String, default: "admin" },
  },
  { timestamps: true },
);

export const Category: Model<InferSchemaType<typeof categorySchema>> =
  mongoose.models.Category || mongoose.model("Category", categorySchema);
export const Brand: Model<InferSchemaType<typeof brandSchema>> =
  mongoose.models.Brand || mongoose.model("Brand", brandSchema);
export const Plan: Model<InferSchemaType<typeof planSchema>> =
  mongoose.models.Plan || mongoose.model("Plan", planSchema);
export const Wallet: Model<InferSchemaType<typeof walletSchema>> =
  mongoose.models.Wallet || mongoose.model("Wallet", walletSchema);
export const WalletLedger: Model<InferSchemaType<typeof walletLedgerSchema>> =
  mongoose.models.WalletLedger || mongoose.model("WalletLedger", walletLedgerSchema);
export const PaymentMethod: Model<InferSchemaType<typeof paymentMethodSchema>> =
  mongoose.models.PaymentMethod || mongoose.model("PaymentMethod", paymentMethodSchema);
export const Deposit: Model<InferSchemaType<typeof depositSchema>> =
  mongoose.models.Deposit || mongoose.model("Deposit", depositSchema);
export const Delivery: Model<InferSchemaType<typeof deliverySchema>> =
  mongoose.models.Delivery || mongoose.model("Delivery", deliverySchema);
export const Subscription: Model<InferSchemaType<typeof subscriptionSchema>> =
  mongoose.models.Subscription || mongoose.model("Subscription", subscriptionSchema);
export const Referral: Model<InferSchemaType<typeof referralSchema>> =
  mongoose.models.Referral || mongoose.model("Referral", referralSchema);
export const FxRate: Model<InferSchemaType<typeof fxRateSchema>> =
  mongoose.models.FxRate || mongoose.model("FxRate", fxRateSchema);
