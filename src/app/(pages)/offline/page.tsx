import Link from "next/link";
import { WifiOff } from "lucide-react";
import { MascotSVG } from "@/components/motion/MascotSVG";

export default function OfflinePage() {
  return (
    <section className="flex min-h-[85vh] flex-col items-center justify-center px-6 pt-24 text-center">
      <MascotSVG state="lost" className="mb-4 h-36 w-36" />
      <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-4 py-1.5 font-mono text-xs font-semibold text-primary">
        <WifiOff className="h-3.5 w-3.5" />
        OFFLINE MODE
      </div>
      <h1 className="mt-4 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
        You&apos;re currently offline
      </h1>
      <p className="mt-3 max-w-md text-sm text-slate-600">
        Your cached catalog pages remain available. Reconnect to submit a PKR
        wallet deposit or place an order.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-full bg-primary px-6 py-3 text-xs font-bold uppercase text-primary-foreground"
      >
        Retry Connection
      </Link>
    </section>
  );
}
