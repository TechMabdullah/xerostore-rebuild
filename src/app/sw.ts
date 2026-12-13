/// <reference lib="webworker" />
import { defaultCache } from "@serwist/next/worker";
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}

declare const self: ServiceWorkerGlobalScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: defaultCache,
  fallbacks: {
    entries: [
      {
        url: "/offline",
        matcher({ request }) {
          return request.destination === "document";
        },
      },
    ],
  },
});

self.addEventListener("push", (event) => {
  if (!event.data) return;
  try {
    const data = event.data.json() as {
      title?: string;
      body?: string;
      url?: string;
    };
    event.waitUntil(
      self.registration.showNotification(data.title || "XEROKHANN", {
        body: data.body || "You have a new update in your vault.",
        icon: "/assets/new/icon-192.png",
        badge: "/assets/new/icon-192.png",
        data: { url: data.url || "/account" },
      }),
    );
  } catch {
    // ignore malformed push payload
  }
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data as { url?: string })?.url || "/account";
  event.waitUntil(self.clients.openWindow(url));
});

serwist.addEventListeners();
