"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Check,
  Copy,
  CreditCard,
  Loader2,
  UploadCloud,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { FALLBACK_CATALOG } from "@/lib/catalog-types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const PAYMENT_METHODS = [
  {
    id: "jazzcash" as const,
    label: "JazzCash (PKR)",
    accountTitle: "ZEROKHANN DIGITAL",
    accountNumber: "0300-0000000",
    note: "Send exact PKR total and upload screenshot + TID.",
  },
  {
    id: "easypaisa" as const,
    label: "Easypaisa (PKR)",
    accountTitle: "ZEROKHANN DIGITAL",
    accountNumber: "0345-0000000",
    note: "Send exact PKR total and upload screenshot + TID.",
  },
  {
    id: "bank" as const,
    label: "Bank Transfer / IBAN (PKR)",
    accountTitle: "ZEROKHANN STUDIO",
    accountNumber: "PK00MEZN0000000000000000",
    note: "Meezan Bank · Instant Raast / IBFT supported.",
  },
  {
    id: "crypto_usdt" as const,
    label: "USDT Crypto (TRC20 / BEP20)",
    accountTitle: "TRC20 / BEP20 Wallet",
    accountNumber: "TZeroKhannDemoWalletAddressTRC20",
    note: "Send exact USDT equivalent and paste TX hash.",
  },
];

function CheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const productSlug = searchParams.get("product") || FALLBACK_CATALOG[0].slug;
  const variantIdParam = searchParams.get("variant");

  const product =
    FALLBACK_CATALOG.find((p) => p.slug === productSlug) || FALLBACK_CATALOG[0];
  const variant =
    product.variants.find((v) => v.id === variantIdParam) || product.variants[0];

  const [method, setMethod] = useState<(typeof PAYMENT_METHODS)[number]["id"]>("jazzcash");
  const [useWallet, setUseWallet] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [activationDetails, setActivationDetails] = useState("");
  const [txId, setTxId] = useState("");
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const selectedMethod =
    PAYMENT_METHODS.find((m) => m.id === method) || PAYMENT_METHODS[0];

  const handleCopy = async () => {
    await navigator.clipboard.writeText(selectedMethod.accountNumber);
    setCopied(true);
    toast.success("Account details copied.");
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    if (!txId.trim() || !proofFile) {
      toast.error("Enter Transaction ID and upload your payment screenshot.");
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            {
              productId: product.id,
              variantId: variant.id,
              quantity: 1,
              activationDetails,
            },
          ],
          currency: method === "crypto_usdt" ? "CRYPTO" : "PKR",
          paymentMethod: method,
          couponCode: couponCode.trim() || undefined,
          useWalletBalance: useWallet,
        }),
      });

      const orderData = (await orderRes.json()) as {
        ok?: boolean;
        orderId?: string;
        orderNumber?: string;
        status?: string;
        error?: string;
      };

      if (!orderRes.ok || !orderData.ok || !orderData.orderId) {
        toast.error(orderData.error || "Sign in required to complete checkout.");
        setSubmitting(false);
        return;
      }

      if (orderData.status !== "approved") {
        const fd = new FormData();
        fd.append("txId", txId.trim());
        fd.append("proof", proofFile);

        const proofRes = await fetch(`/api/orders/${orderData.orderId}/proof`, {
          method: "POST",
          body: fd,
        });
        const proofData = (await proofRes.json()) as { ok?: boolean; error?: string };
        if (!proofRes.ok || !proofData.ok) {
          toast.error(proofData.error || "Order created, but proof upload failed.");
          router.push(`/orders/${orderData.orderNumber}`);
          return;
        }
      }

      toast.success(`Order ${orderData.orderNumber} submitted!`);
      router.push(`/orders/${orderData.orderNumber}`);
    } catch {
      toast.error("Network error during checkout.");
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        CHECKOUT // ATOMIC STOCK RESERVATION
      </span>
      <h1 className="mt-3 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
        Complete Your Order
      </h1>

      <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Payment Method & Proof Upload */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-7">
          {variant.deliveryType === "own_account_activation" ||
          variant.deliveryType === "invite_link" ? (
            <div className="rounded-2xl border border-white/10 bg-card p-6">
              <Label htmlFor="activation-details">
                Email / Username for Activation
              </Label>
              <Input
                id="activation-details"
                value={activationDetails}
                onChange={(e) => setActivationDetails(e.target.value)}
                placeholder="you@email.com (where we should activate or invite)"
                className="mt-2 h-11 border-white/15 bg-background/60"
                required
              />
            </div>
          ) : null}

          <div className="rounded-2xl border border-white/10 bg-card p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-foreground">
              <CreditCard className="h-4 w-4 text-primary" />
              Select Payment Method
            </h2>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PAYMENT_METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMethod(m.id)}
                  className={cn(
                    "rounded-xl border p-3.5 text-left text-xs font-semibold transition-all",
                    method === m.id
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-white/10 bg-white/5 text-foreground hover:border-white/25",
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#0D0D12] p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase text-muted-foreground">
                    {selectedMethod.accountTitle}
                  </p>
                  <p className="mt-1 font-mono text-sm font-bold text-foreground">
                    {selectedMethod.accountNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 font-mono text-[11px] text-primary hover:border-primary"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {selectedMethod.note}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-card p-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="checkout-txid">Transaction ID / Hash</Label>
              <Input
                id="checkout-txid"
                value={txId}
                onChange={(e) => setTxId(e.target.value)}
                placeholder="e.g. TID-98431209 or 0x..."
                className="h-11 border-white/15 bg-background/60"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="checkout-proof">
                Payment Screenshot / Receipt (JPG, PNG, WEBP, PDF · Max 5MB)
              </Label>
              <label
                htmlFor="checkout-proof"
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 bg-background/40 p-6 text-center transition-colors hover:border-primary/60"
              >
                <UploadCloud className="h-6 w-6 text-primary" />
                <span className="text-xs text-foreground">
                  {proofFile ? proofFile.name : "Click or drag & drop payment proof"}
                </span>
                <input
                  id="checkout-proof"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  className="sr-only"
                  onChange={(e) => setProofFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground transition-transform hover:scale-[1.01] disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Reserving &amp; Submitting...
                </>
              ) : (
                "Submit Order & Payment Proof"
              )}
            </button>
          </div>
        </form>

        {/* Right: Order Summary */}
        <aside className="space-y-6 lg:col-span-5">
          <div className="rounded-2xl border border-white/10 bg-card p-6">
            <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
              Order Summary
            </h2>
            <div className="mt-4 border-b border-white/10 pb-4">
              <p className="font-display text-xl font-bold text-foreground">
                {product.title}
              </p>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                {variant.label} · {variant.warrantyDays}d warranty
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <div className="flex gap-2">
                <Input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  placeholder="Coupon code (optional)"
                  className="h-10 border-white/15 bg-background/60 text-xs"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={useWallet}
                  onChange={(e) => setUseWallet(e.target.checked)}
                  className="accent-primary"
                />
                <Wallet className="h-3.5 w-3.5 text-primary" />
                Apply Account Wallet credit if available
              </label>
            </div>

            <div className="mt-6 flex items-baseline justify-between border-t border-white/10 pt-4">
              <span className="font-mono text-xs uppercase text-muted-foreground">
                Total Due
              </span>
              <div className="text-right">
                <div className="font-display text-2xl font-bold text-primary">
                  Rs {variant.pricePkr.toLocaleString()}
                </div>
                <div className="font-mono text-[11px] text-muted-foreground">
                  ≈ ${variant.priceUsd.toFixed(2)} USDT
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen pt-32 text-center text-sm text-muted-foreground">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}
