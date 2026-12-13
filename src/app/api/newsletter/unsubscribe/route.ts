import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { NewsletterSubscriber } from "@/lib/models";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") || "";

  if (!token) {
    return new NextResponse("Invalid unsubscribe link.", { status: 400 });
  }

  await connectDB();
  const updated = await NewsletterSubscriber.findOneAndUpdate(
    { unsubscribeToken: token },
    {
      $set: {
        status: "unsubscribed",
        confirmToken: "",
        unsubscribedAt: new Date(),
      },
    },
  );

  if (!updated) {
    return new NextResponse("Subscriber not found.", { status: 404 });
  }

  return new NextResponse(
    "You have been unsubscribed from ZEROKHANN emails. You will not be re-added.",
    { status: 200, headers: { "Content-Type": "text/plain" } },
  );
}
