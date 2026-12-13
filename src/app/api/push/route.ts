import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { PushSubscriptionModel } from "@/lib/models";

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = (await request.json()) as {
      endpoint?: string;
      keys?: { p256dh?: string; auth?: string };
      preferences?: Record<string, boolean>;
      deviceInfo?: string;
    };

    if (!body.endpoint || !body.keys?.p256dh || !body.keys?.auth) {
      return NextResponse.json({ ok: false, error: "Invalid subscription." }, { status: 400 });
    }

    await connectDB();
    await PushSubscriptionModel.findOneAndUpdate(
      { endpoint: body.endpoint },
      {
        $set: {
          userId: user.id,
          keys: { p256dh: body.keys.p256dh, auth: body.keys.auth },
          ...(body.preferences ? { preferences: body.preferences } : {}),
          deviceInfo: body.deviceInfo || "",
        },
      },
      { upsert: true },
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json({ ok: false, error: "Sign in required." }, { status: 401 });
    }
    return NextResponse.json({ ok: false, error: "Push subscribe failed." }, { status: 500 });
  }
}
