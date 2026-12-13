"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaRegister() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      // Show after brief engagement
      window.setTimeout(() => {
        setDeferredPrompt(e as BeforeInstallPromptEvent);
      }, 12000);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    return () =>
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
  }, []);

  if (!deferredPrompt || dismissed) return null;

  return (
    <div className="fixed bottom-20 right-4 z-40 flex max-w-xs items-center gap-3 rounded-2xl border border-indigo-200 bg-white/95 p-3.5 text-xs shadow-xl backdrop-blur-xl">
      <div className="flex-1">
        <p className="font-display font-bold text-slate-900">Install XEROKHANN</p>
        <p className="text-[11px] text-slate-500">
          Fast app shell &amp; instant order alerts.
        </p>
      </div>
      <button
        type="button"
        onClick={async () => {
          await deferredPrompt.prompt();
          setDeferredPrompt(null);
        }}
        className="inline-flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 font-mono text-[10px] font-bold uppercase text-primary-foreground"
      >
        <Download className="h-3 w-3" />
        Install
      </button>
      <button
        type="button"
        aria-label="Dismiss install prompt"
        onClick={() => setDismissed(true)}
        className="text-slate-400 hover:text-slate-700"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
