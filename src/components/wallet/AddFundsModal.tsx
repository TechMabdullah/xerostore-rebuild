"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Loader2, ScanText, UploadCloud, Wallet } from "lucide-react";
import imageCompression from "browser-image-compression";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const DRAFT_KEY = "zk_deposit_draft_v1";
const QUICK_AMOUNTS = [1000, 2500, 5000, 10000];
const DEFAULT_FX_RATE = 278;

const DEPOSIT_METHODS = [
  {
    id: "jazzcash" as const,
    label: "EasyPaisa / SadaPay / NayaPay",
    type: "local" as const,
    title: "ZEROKHANN DIGITAL",
    detail: "0300-0000000",
    hint: "Send PKR via EasyPaisa, SadaPay, NayaPay, OPay, or JazzCash.",
  },
  {
    id: "bank" as const,
    label: "Bank Transfer (IBAN)",
    type: "local" as const,
    title: "ZEROKHANN STUDIO",
    detail: "PK00MEZN0000000000000000",
    hint: "Instant Raast / IBFT supported.",
  },
  {
    id: "crypto_usdt" as const,
    label: "Binance USDT (Pay ID / TRC20)",
    type: "usdt" as const,
    title: "Binance Pay ID (0% fee)",
    detail: "1137394967",
    hint: "Transfer USDT via Binance Pay ID (1137394967) or TRC20, then enter TxID below.",
  },
];

export function AddFundsModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [amountPkr, setAmountPkr] = useState(1000);
  const [methodId, setMethodId] =
    useState<(typeof DEPOSIT_METHODS)[number]["id"]>("crypto_usdt");
  const [txId, setTxId] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Restore saved deposit draft
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(DRAFT_KEY);
        if (!raw) return;
        const draft = JSON.parse(raw) as {
          amountPkr?: number;
          methodId?: (typeof DEPOSIT_METHODS)[number]["id"];
          txId?: string;
        };
        if (draft.amountPkr) setAmountPkr(draft.amountPkr);
        if (draft.methodId) setMethodId(draft.methodId);
        if (draft.txId) setTxId(draft.txId);
      } catch {
        // ignore invalid draft
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  // Auto-save deposit draft
  useEffect(() => {
    try {
      window.localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ amountPkr, methodId, txId }),
      );
    } catch {
      // ignore storage quota
    }
  }, [amountPkr, methodId, txId]);

  const selectedMethod =
    DEPOSIT_METHODS.find((m) => m.id === methodId) || DEPOSIT_METHODS[0];
  const usdtEquivalent = (amountPkr / DEFAULT_FX_RATE).toFixed(2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(selectedMethod.detail);
    if ("vibrate" in navigator) navigator.vibrate?.(15);
    setCopied(true);
    toast.success("Copied destination details.");
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleFileChange = async (file: File | null) => {
    if (!file) {
      setProof(null);
      return;
    }
    if (file.type.startsWith("image/") && file.size > 600_000) {
      try {
        const compressed = await imageCompression(file, {
          maxSizeMB: 0.8,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
        });
        setProof(new File([compressed], file.name, { type: compressed.type }));
        return;
      } catch {
        setProof(file);
        return;
      }
    }
    setProof(file);
  };

  const handleLazyOcr = async () => {
    if (!proof || !proof.type.startsWith("image/") || scanning) return;
    setScanning(true);
    try {
      const { createWorker } = await import("tesseract.js");
      const worker = await createWorker("eng");
      const { data } = await worker.recognize(proof);
      await worker.terminate();
      const match = data.text.match(/(?:TID|TX|ID|Ref)[:\s#-]*([A-Za-z0-9]{6,32})/i);
      if (match?.[1]) {
        setTxId(match[1]);
        toast.success(`Detected TxID: ${match[1]} — please verify.`);
      } else {
        toast.info("Could not auto-detect TxID; please enter it manually.");
      }
    } catch {
      toast.error("OCR unavailable on this image.");
    } finally {
      setScanning(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!txId.trim() || !proof) {
      toast.error("Please enter your TxID and upload the payment screenshot.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("amountPkr", String(amountPkr));
      fd.append("currency", selectedMethod.type === "usdt" ? "CRYPTO" : "PKR");
      fd.append("method", methodId);
      fd.append("txId", txId.trim());
      fd.append("proof", proof);

      const res = await fetch("/api/wallet/topup", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Sign in required to submit deposit.");
        return;
      }

      window.localStorage.removeItem(DRAFT_KEY);
      if ("vibrate" in navigator) navigator.vibrate?.([15, 30, 15]);
      toast.success("Deposit submitted! Wallet credits upon verification.");
      setTxId("");
      setProof(null);
      onOpenChange(false);
    } catch {
      toast.error("Network error during deposit submission.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90svh] max-w-lg overflow-y-auto border-slate-200 bg-white text-slate-900 shadow-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-xl font-bold">
            <Wallet className="h-5 w-5 text-primary" />
            Add Funds to PKR Wallet
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Drafts save automatically so you can switch to your banking app.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-xs text-slate-700">Amount (PKR)</Label>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setAmountPkr(amt)}
                  className={cn(
                    "min-h-[44px] rounded-xl border font-mono text-xs font-bold transition-colors",
                    amountPkr === amt
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-slate-200 bg-slate-50 text-slate-800 hover:border-slate-300",
                  )}
                >
                  {amt.toLocaleString()}
                </button>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between gap-3">
              <Input
                type="number"
                inputMode="numeric"
                min={100}
                value={amountPkr}
                onChange={(e) => setAmountPkr(Math.max(100, Number(e.target.value) || 0))}
                className="h-11 border-slate-200 bg-slate-50 font-mono text-sm text-slate-900"
              />
              <span className="shrink-0 font-mono text-xs font-semibold text-primary">
                ≈ {usdtEquivalent} USDT
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {DEPOSIT_METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMethodId(m.id)}
                className={cn(
                  "min-h-[44px] rounded-xl border p-2.5 text-left text-[11px] font-semibold transition-colors",
                  methodId === m.id
                    ? "border-primary bg-indigo-50 text-primary"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900",
                )}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] uppercase text-slate-500">
                  {selectedMethod.title}
                </p>
                <p className="mt-0.5 font-mono text-sm font-bold text-slate-900">
                  {selectedMethod.detail}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-full border border-indigo-200 bg-white px-3 font-mono text-[11px] font-semibold text-primary hover:bg-indigo-50"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-600">
              {selectedMethod.hint}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="modal-txid" className="text-xs text-slate-700">
              Transaction ID (TxID)
            </Label>
            <Input
              id="modal-txid"
              value={txId}
              onChange={(e) => setTxId(e.target.value)}
              placeholder="Enter TxID / Binance Order ID"
              className="h-11 border-slate-200 bg-slate-50 text-xs text-slate-900"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="flex min-h-[56px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600 hover:border-primary">
              <UploadCloud className="h-4 w-4 text-primary" />
              <span>{proof ? proof.name : "Upload or snap payment proof (auto-compressed)"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                className="sr-only"
                onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
              />
            </label>

            {proof && proof.type.startsWith("image/") && (
              <button
                type="button"
                disabled={scanning}
                onClick={handleLazyOcr}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-primary hover:underline disabled:opacity-60"
              >
                <ScanText className="h-3.5 w-3.5" />
                {scanning ? "Scanning screenshot..." : "Auto-detect TxID from screenshot"}
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting Deposit...
              </>
            ) : (
              "Submit Deposit Proof"
            )}
          </button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
