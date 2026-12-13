import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const pushSubscriptionSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    endpoint: { type: String, required: true, unique: true },
    keys: {
      p256dh: { type: String, required: true },
      auth: { type: String, required: true },
    },
    preferences: {
      depositUpdates: { type: Boolean, default: true },
      orderDelivered: { type: Boolean, default: true },
      planExpiring: { type: Boolean, default: true },
      ticketReply: { type: Boolean, default: true },
      backInStock: { type: Boolean, default: true },
      priceDrop: { type: Boolean, default: true },
    },
    deviceInfo: { type: String, default: "" },
  },
  { timestamps: true },
);

export type PushSubscriptionDoc = InferSchemaType<typeof pushSubscriptionSchema>;

export const PushSubscriptionModel: Model<PushSubscriptionDoc> =
  mongoose.models.PushSubscription ||
  mongoose.model("PushSubscription", pushSubscriptionSchema);
