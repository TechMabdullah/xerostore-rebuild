import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const userSchema = new Schema(
  {
    clerkId: { type: String, required: true, unique: true, index: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    walletBalancePkr: { type: Number, default: 0, min: 0 },
    loyaltyPoints: { type: Number, default: 0, min: 0 },
    referralCode: { type: String, unique: true, sparse: true },
    referredBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true },
);

const walletTransactionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: ["topup", "purchase", "refund", "adjustment"],
      required: true,
    },
    amountPkr: { type: Number, required: true },
    currency: { type: String, enum: ["PKR", "CRYPTO", "WALLET"], default: "PKR" },
    method: { type: String, default: "jazzcash" },
    txId: { type: String, default: "" },
    proofKey: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    rejectionReason: { type: String, default: "" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    reviewedAt: { type: Date, default: null },
    note: { type: String, default: "" },
  },
  { timestamps: true },
);

const notificationSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: {
      type: String,
      enum: [
        "payment_approved",
        "payment_rejected",
        "order_delivered",
        "plan_expiring",
        "download_ready",
        "ticket_reply",
        "request_update",
        "wallet_approved",
        "low_stock",
        "system",
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, default: "" },
    href: { type: String, default: "/account" },
    read: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export type UserDoc = InferSchemaType<typeof userSchema>;
export type WalletTransactionDoc = InferSchemaType<typeof walletTransactionSchema>;
export type NotificationDoc = InferSchemaType<typeof notificationSchema>;

export const User: Model<UserDoc> =
  mongoose.models.User || mongoose.model("User", userSchema);

export const WalletTransaction: Model<WalletTransactionDoc> =
  mongoose.models.WalletTransaction ||
  mongoose.model("WalletTransaction", walletTransactionSchema);

export const Notification: Model<NotificationDoc> =
  mongoose.models.Notification ||
  mongoose.model("Notification", notificationSchema);
