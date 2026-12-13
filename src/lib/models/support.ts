import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ticketMessageSchema = new Schema(
  {
    senderId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    senderRole: { type: String, enum: ["customer", "admin"], required: true },
    body: { type: String, required: true },
    attachments: [{ type: String }], // Private Supabase storage keys
    isInternalNote: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const ticketSchema = new Schema(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    orderId: { type: Schema.Types.ObjectId, ref: "Order", default: null },
    activePlanId: { type: Schema.Types.ObjectId, ref: "ActivePlan", default: null },
    subject: { type: String, required: true },
    status: {
      type: String,
      enum: ["open", "waiting_customer", "resolved"],
      default: "open",
      index: true,
    },
    assignedTo: { type: Schema.Types.ObjectId, ref: "User", default: null },
    messages: [ticketMessageSchema],
  },
  { timestamps: true },
);

const newsletterSubscriberSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "active", "unsubscribed"],
      default: "pending",
      index: true,
    },
    confirmToken: { type: String, default: "" },
    unsubscribeToken: { type: String, required: true, unique: true },
    preferences: [{ type: String }], // new_plans | price_drops | tips_updates
    welcomeCouponCode: { type: String, default: "" },
    welcomeStep: { type: Number, default: 0 },
    confirmedAt: { type: Date, default: null },
    unsubscribedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

const newsletterCampaignSchema = new Schema(
  {
    subject: { type: String, required: true },
    htmlBody: { type: String, required: true },
    segment: { type: String, default: "all" },
    recipientCount: { type: Number, default: 0 },
    sentCount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "sending", "sent", "partial"],
      default: "draft",
    },
    sentBy: { type: Schema.Types.ObjectId, ref: "User", default: null },
    sentAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type TicketDoc = InferSchemaType<typeof ticketSchema>;
export type NewsletterSubscriberDoc = InferSchemaType<
  typeof newsletterSubscriberSchema
>;
export type NewsletterCampaignDoc = InferSchemaType<
  typeof newsletterCampaignSchema
>;

export const Ticket: Model<TicketDoc> =
  mongoose.models.Ticket || mongoose.model("Ticket", ticketSchema);

export const NewsletterSubscriber: Model<NewsletterSubscriberDoc> =
  mongoose.models.NewsletterSubscriber ||
  mongoose.model("NewsletterSubscriber", newsletterSubscriberSchema);

export const NewsletterCampaign: Model<NewsletterCampaignDoc> =
  mongoose.models.NewsletterCampaign ||
  mongoose.model("NewsletterCampaign", newsletterCampaignSchema);
