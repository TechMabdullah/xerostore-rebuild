"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Clock, MessageCircle, Share2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import type { CatalogProduct } from "@/lib/catalog-types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function ProductDetailClient({ product }: { product: CatalogProduct }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [currency, setCurrency] = useState<"PKR" | "USD">("PKR");
  const [showStickyBar, setShowStickyBar] = useState(false);
  const mainBuyRef = useRef<HTMLDivElement>(null);

  const variant = product.variants[selectedIdx] ?? product.variants[0];

  useEffect(() => {
    const el = mainBuyRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyBar(!entry.isIntersecting),
      { threshold: 0 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  if (!variant) return null;

  const isSoldOut = variant.availableStock === 0;

  return (
    <div className="mx-auto max-w-7xl px-6 pt-28 pb-24 sm:px-10">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-slate-500 hover:text-primary"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Catalog
      </Link>

      <div className="mt-8 grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="group relative aspect-[16/11] overflow-hidden rounded-3xl border border-slate-200 bg-indigo-50 shadow-sm">
            <Image
              src={product.image}
              alt={product.title}
              fill
              priority
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
            <div className="absolute left-5 top-5">
              <Badge className="border border-slate-200 bg-white/95 font-mono text-xs uppercase text-slate-800">
                {product.category}
              </Badge>
            </div>
          </div>

          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              What You Receive
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-700">
              {product.whatsIncluded.map((item) => (
                <li key={item} className="flex items-center gap-2.5">
                  <Check className="h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="flex items-center justify-between gap-4">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              {product.deliveryTimeLabel}
            </span>
            <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
              {(["PKR", "USD"] as const).map((cur) => (
                <button
                  key={cur}
                  type="button"
                  onClick={() => setCurrency(cur)}
                  className={cn(
                    "rounded-full px-3 py-1 font-mono text-[11px] font-bold",
                    currency === cur
                      ? "bg-primary text-primary-foreground"
                      : "text-slate-600",
                  )}
                >
                  {cur}
                </button>
              ))}
            </div>
          </div>

          <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            {product.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            {product.description}
          </p>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-4xl font-bold tabular-nums text-primary">
              {currency === "PKR"
                ? `Rs ${variant.pricePkr.toLocaleString()}`
                : `$${variant.priceUsd.toFixed(2)}`}
            </span>
            <span className="font-mono text-xs text-slate-500">
              / {variant.durationMonths} Month(s) · {variant.region}
            </span>
          </div>

          <div className="mt-8">
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-slate-500">
              Select Plan Variant
            </span>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {product.variants.map((v, idx) => {
                const active = idx === selectedIdx;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={cn(
                      "flex flex-col items-start rounded-2xl border p-4 text-left transition-all",
                      active
                        ? "border-primary bg-indigo-50"
                        : "border-slate-200 bg-white hover:border-slate-300",
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold text-slate-900">
                        {v.label}
                      </span>
                      {v.isBestValue && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-amber-800">
                          Best
                        </span>
                      )}
                    </div>
                    <span className="mt-1 font-mono text-xs font-semibold text-primary">
                      {currency === "PKR"
                        ? `Rs ${v.pricePkr.toLocaleString()}`
                        : `$${v.priceUsd.toFixed(2)}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div ref={mainBuyRef} className="mt-8 space-y-3">
            {isSoldOut ? (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-4 font-mono text-xs text-red-700">
                This variant is currently sold out. Check another duration or
                join the restock waitlist from the catalog.
              </div>
            ) : (
              <Link
                href={`/checkout?product=${encodeURIComponent(product.slug)}&variant=${encodeURIComponent(variant.id)}`}
                className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-full bg-primary text-sm font-bold uppercase tracking-wider text-primary-foreground shadow-lg shadow-indigo-500/20 transition-transform hover:scale-[1.01] active:scale-[0.98]"
              >
                Proceed to Checkout
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={async () => {
                  const shareUrl = window.location.href;
                  if (navigator.share) {
                    await navigator.share({
                      title: product.title,
                      text: `${product.title} (${variant.label}) — Rs ${variant.pricePkr.toLocaleString()} on XEROKHANN`,
                      url: shareUrl,
                    });
                  } else {
                    await navigator.clipboard.writeText(shareUrl);
                    toast.success("Plan link copied for WhatsApp sharing!");
                  }
                }}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white font-mono text-xs font-semibold text-slate-700 hover:border-primary hover:text-primary"
              >
                <Share2 className="h-3.5 w-3.5" />
                Share Plan
              </button>

              <a
                href={`https://wa.me/${(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/[^\d]/g, "")}?text=${encodeURIComponent(`Hi XEROKHANN, I have a question about ${product.title} (${variant.label})`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-white font-mono text-xs font-semibold text-emerald-700 hover:border-emerald-400"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Ask on WhatsApp
              </a>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-primary">
                <Clock className="h-4 w-4" />
                Warranty Period
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {variant.warrantyDays} days ({product.warrantyPolicy}).
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-primary">
                <ShieldCheck className="h-4 w-4" />
                Replacement Rules
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {product.replacementRules}
              </p>
            </div>
          </div>

          <p className="mt-6 font-mono text-[11px] leading-relaxed text-slate-500">
            Not affiliated: XEROKHANN is an independent reseller and is not
            affiliated with the brands listed.
          </p>
        </div>
      </div>

      <AnimatePresence>
        {showStickyBar && !isSoldOut && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-full border border-slate-200 bg-white/95 px-6 py-3 shadow-2xl backdrop-blur-xl"
          >
            <div className="truncate">
              <p className="truncate font-display text-sm font-bold text-slate-900">
                {product.title}
              </p>
              <p className="font-mono text-xs font-semibold text-primary">
                {variant.label} ·{" "}
                {currency === "PKR"
                  ? `Rs ${variant.pricePkr.toLocaleString()}`
                  : `$${variant.priceUsd.toFixed(2)}`}
              </p>
            </div>
            <Link
              href={`/checkout?product=${encodeURIComponent(product.slug)}&variant=${encodeURIComponent(variant.id)}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 font-mono text-xs font-bold uppercase text-primary-foreground"
            >
              Buy Now
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
