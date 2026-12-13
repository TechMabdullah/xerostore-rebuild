import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const announcementBarSchema = new Schema(
  {
    message: { type: String, required: true },
    ctaLabel: { type: String, default: "" },
    ctaHref: { type: String, default: "" },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const auditLogSchema = new Schema(
  {
    actorId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    actorEmail: { type: String, required: true },
    action: { type: String, required: true, index: true },
    targetType: { type: String, required: true },
    targetId: { type: String, default: "" },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true },
);

const storeSettingsSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "default" },
    storeName: { type: String, default: "ZEROKHANN" },
    supportEmail: { type: String, default: "hello@zerokhann.com" },
    whatsappNumber: { type: String, default: "" },
    pkrToUsdRate: { type: Number, default: 278 },
    paymentMethods: {
      jazzcash: {
        enabled: { type: Boolean, default: true },
        accountTitle: { type: String, default: "" },
        accountNumber: { type: String, default: "" },
      },
      easypaisa: {
        enabled: { type: Boolean, default: true },
        accountTitle: { type: String, default: "" },
        accountNumber: { type: String, default: "" },
      },
      bank: {
        enabled: { type: Boolean, default: true },
        bankName: { type: String, default: "" },
        accountTitle: { type: String, default: "" },
        iban: { type: String, default: "" },
      },
      crypto: {
        enabled: { type: Boolean, default: true },
        network: { type: String, default: "USDT (TRC20 / BEP20)" },
        walletAddress: { type: String, default: "" },
      },
    },
    invoiceFooterNote: {
      type: String,
      default: "Thank you for your business with ZEROKHANN Studio.",
    },
    showRecentPurchases: { type: Boolean, default: true },
  },
  { timestamps: true },
);

const emailQuotaLogSchema = new Schema(
  {
    dateKey: { type: String, required: true, unique: true }, // YYYY-MM-DD
    sentCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type AuditLogDoc = InferSchemaType<typeof auditLogSchema>;
export type StoreSettingsDoc = InferSchemaType<typeof storeSettingsSchema>;

export const AnnouncementBar =
  mongoose.models.AnnouncementBar ||
  mongoose.model("AnnouncementBar", announcementBarSchema);

export const AuditLog: Model<AuditLogDoc> =
  mongoose.models.AuditLog || mongoose.model("AuditLog", auditLogSchema);

export const StoreSettings: Model<StoreSettingsDoc> =
  mongoose.models.StoreSettings ||
  mongoose.model("StoreSettings", storeSettingsSchema);

export const EmailQuotaLog =
  mongoose.models.EmailQuotaLog ||
  mongoose.model("EmailQuotaLog", emailQuotaLogSchema);
