"use client";

import { useState } from "react";
import { Loader2, UploadCloud, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface WalletTx {
  id: string;
  type: string;
  amountPkr: number;
  method: string;
  status: string;
  txId: string;
  createdAt: string;
}

export function WalletTopUpClient({
  balancePkr,
  transactions,
}: {
  balancePkr: number;
  transactions: WalletTx[];
}) {
  const [amountPkr, setAmountPkr] = useState("2000");
  const [method, setMethod] = useState<"jazzcash" | "easypaisa" | "bank" | "crypto_usdt">("jazzcash");
  const [txId, setTxId] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!proof || !txId.trim()) {
      toast.error("Provide a Transaction ID and upload proof.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("amountPkr", amountPkr);
      fd.append("currency", method === "crypto_usdt" ? "CRYPTO" : "PKR");
      fd.append("method", method);
      fd.append("txId", txId.trim());
      fd.append("proof", proof);

      const res = await fetch("/api/wallet/topup", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        toast.error(data.error || "Top-up request failed.");
        return;
      }

      toast.success("Top-up proof submitted! Funds credit upon admin approval.");
      setTxId("");
      setProof(null);
    } catch {
      toast.error("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-6">
        <div className="rounded-2xl border border-primary/30 bg-primary/10 p-6">
          <div className="flex items-center gap-2 font-mono text-xs uppercase text-primary">
            <Wallet className="h-4 w-4" />
            Available Balance
          </div>
          <div className="mt-2 font-display text-4xl font-bold text-foreground">
            Rs {balancePkr.toLocaleString()}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-white/10 bg-card p-6"
        >
          <h2 className="font-display text-xl font-bold text-foreground">
            Add Funds (PKR or Crypto)
          </h2>

          <div className="space-y-2">
            <Label htmlFor="topup-amount">Amount (PKR)</Label>
            <Input
              id="topup-amount"
              type="number"
              min={100}
              value={amountPkr}
              onChange={(e) => setAmountPkr(e.target.value)}
              className="h-11 border-white/15 bg-background/60"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["jazzcash", "JazzCash"],
                ["easypaisa", "Easypaisa"],
                ["bank", "Bank / IBAN"],
                ["crypto_usdt", "USDT Crypto"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setMethod(id)}
                className={cn(
                  "rounded-xl border px-3 py-2.5 text-xs font-semibold",
                  method === id
                    ? "border-primary bg-primary/15 text-primary"
                    : "border-white/10 bg-white/5 text-muted-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <Label htmlFor="topup-txid">Transaction ID / Hash</Label>
            <Input
              id="topup-txid"
              value={txId}
              onChange={(e) => setTxId(e.target.value)}
              placeholder="Enter TID or TX hash"
              className="h-11 border-white/15 bg-background/60"
              required
            />
          </div>

          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 p-5 text-center hover:border-primary/60">
            <UploadCloud className="h-5 w-5 text-primary" />
            <span className="text-xs text-foreground">
              {proof ? proof.name : "Upload payment screenshot (max 5MB)"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="sr-only"
              onChange={(e) => setProof(e.target.files?.[0] ?? null)}
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Add Funds Request"
            )}
          </button>
        </form>
      </div>

      {/* Ledger */}
      <div className="lg:col-span-6">
        <div className="rounded-2xl border border-white/10 bg-card p-6">
          <h2 className="font-display text-xl font-bold text-foreground">
            Wallet Ledger
          </h2>
          {transactions.length === 0 ? (
            <p className="mt-6 text-sm text-muted-foreground">
              No wallet transactions yet.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-white/10">
              {transactions.map((t) => (
                <li key={t.id} className="flex items-center justify-between py-3.5">
                  <div>
                    <p className="text-sm font-semibold capitalize text-foreground">
                      {t.type} · {t.method}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {t.txId || t.createdAt}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-sm font-bold text-primary">
                      {t.amountPkr >= 0 ? "+" : ""}Rs {t.amountPkr.toLocaleString()}
                    </p>
                    <span className="font-mono text-[10px] uppercase text-muted-foreground">
                      {t.status}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
