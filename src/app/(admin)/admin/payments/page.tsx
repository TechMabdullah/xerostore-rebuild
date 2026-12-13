"use client";

import { useEffect, useState } from "react";
import { Check, ExternalLink, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";

interface PaymentQueueItem {
  id: string;
  kind: "order" | "wallet";
  reference: string;
  amountPkr: number;
  method: string;
  txId: string;
  proofUrl: string;
}

export default function AdminPaymentsQueuePage() {
  const [items, setItems] = useState<PaymentQueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/payments")
      .then((r) => r.json())
      .then((d: { ok?: boolean; items?: PaymentQueueItem[] }) => {
        if (d.ok && d.items) setItems(d.items);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAction = async (
    item: PaymentQueueItem,
    action: "approve" | "reject",
  ) => {
    let rejectionReason = "";
    if (action === "reject") {
      rejectionReason =
        window.prompt("Reason for rejection:") || "Proof could not be verified.";
    }

    setBusyId(item.id);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: item.id,
          kind: item.kind,
          action,
          rejectionReason,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Action failed.");
        return;
      }
      setItems((prev) => prev.filter((x) => x.id !== item.id));
      toast.success(
        action === "approve"
          ? `${item.reference} approved!`
          : `${item.reference} rejected.`,
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-foreground">
        Payments Queue
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Inspect uploaded PKR / Crypto proofs and approve or reject in one click.
      </p>

      {loading ? (
        <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Loading queue...
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/10 bg-card p-8 text-sm text-muted-foreground">
          All caught up! No pending payment proofs.
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                exit={{ opacity: 0, x: 40 }}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-card p-6"
              >
                <div>
                  <span className="font-mono text-[10px] uppercase text-primary">
                    {item.kind === "wallet" ? "WALLET TOP-UP" : "ORDER"} · {item.method}
                  </span>
                  <h2 className="mt-1 font-display text-lg font-bold text-foreground">
                    {item.reference} — Rs {item.amountPkr.toLocaleString()}
                  </h2>
                  <p className="font-mono text-xs text-muted-foreground">
                    TX: {item.txId}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {item.proofUrl && (
                    <a
                      href={item.proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 font-mono text-xs text-foreground hover:border-primary"
                    >
                      View Proof
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleAction(item, "approve")}
                    className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-mono text-xs font-bold text-primary-foreground disabled:opacity-60"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === item.id}
                    onClick={() => handleAction(item, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-full border border-destructive/40 bg-destructive/15 px-4 py-2 font-mono text-xs font-bold text-destructive disabled:opacity-60"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
