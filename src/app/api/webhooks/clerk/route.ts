import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { Webhook } from "svix";
import { connectDB } from "@/lib/db";
import { User } from "@/lib/models";

interface ClerkWebhookEvent {
  type: string;
  data: {
    id: string;
    email_addresses?: Array<{ id: string; email_address: string }>;
    primary_email_address_id?: string;
    first_name?: string | null;
    last_name?: string | null;
    image_url?: string;
  };
}

export async function POST(request: Request) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "CLERK_WEBHOOK_SECRET is not configured." },
      { status: 500 },
    );
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing Svix headers." }, { status: 400 });
  }

  const payload = await request.text();
  const wh = new Webhook(secret);

  let evt: ClerkWebhookEvent;
  try {
    evt = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as unknown as ClerkWebhookEvent;
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook signature." },
      { status: 400 },
    );
  }

  if (evt.type === "user.created" || evt.type === "user.updated") {
    const email =
      evt.data.email_addresses?.find(
        (e) => e.id === evt.data.primary_email_address_id,
      )?.email_address ||
      evt.data.email_addresses?.[0]?.email_address ||
      "";

    if (email) {
      await connectDB();
      const fullName = [evt.data.first_name, evt.data.last_name]
        .filter(Boolean)
        .join(" ");

      await User.findOneAndUpdate(
        { clerkId: evt.data.id },
        {
          $set: {
            email: email.toLowerCase(),
            name: fullName || "Customer",
            avatarUrl: evt.data.image_url || "",
          },
          $setOnInsert: {
            clerkId: evt.data.id,
            role: "customer",
            walletBalancePkr: 0,
          },
        },
        { upsert: true },
      );
    }
  }

  return NextResponse.json({ received: true });
}
