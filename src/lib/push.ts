import * as webpush from "web-push";
import { connectDB } from "@/lib/db";
import { PushSubscriptionModel } from "@/lib/models";

function configureVapid() {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:hello@xerokhann.com";
  if (pub && priv) {
    webpush.setVapidDetails(subject, pub, priv);
    return true;
  }
  return false;
}

export async function sendUserPushNotification(params: {
  userId: string;
  title: string;
  body: string;
  url?: string;
}) {
  if (!configureVapid()) return 0;
  await connectDB();
  const subs = await PushSubscriptionModel.find({ userId: params.userId }).lean();
  let sent = 0;

  for (const sub of subs) {
    if (!sub.keys?.p256dh || !sub.keys?.auth) continue;
    try {
      await webpush.sendNotification(
        {
          endpoint: sub.endpoint,
          keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        },
        JSON.stringify({
          title: params.title,
          body: params.body,
          url: params.url || "/account",
        }),
      );
      sent += 1;
    } catch {
      continue;
    }
  }
  return sent;
}
