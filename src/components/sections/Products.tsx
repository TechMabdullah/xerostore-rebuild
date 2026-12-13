"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Fuse from "fuse.js";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Bell, Heart, Search, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  FALLBACK_CATALOG,
  type CatalogProduct,
} from "@/lib/catalog-types";
import { Badge } from "@/components/ui/badge";
import { REVEAL_EASE } from "@/lib/motion-tokens";
import { cn } from "@/lib/utils";

export function Products({
  initialProducts = FALLBACK_CATALOG,
}: {
  initialProducts?: CatalogProduct[];
}) {
  const prefersReduced = useReducedMotion();
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(initialProducts.map((p) => p.category)))],
    [initialProducts],
  );

  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price_asc" | "price_desc">("featured");
  const [currency, setCurrency] = useState<"PKR" | "USD">("PKR");
  const [selectedVariantMap, setSelectedVariantMap] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<string[]>([]);

  const fuse = useMemo(
    () =>
      new Fuse(initialProducts, {
        keys: ["title", "category", "subtitle", "description"],
        threshold: 0.35,
      }),
    [initialProducts],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim();
    const searched = q ? fuse.search(q).map((r) => r.item) : initialProducts;
    const list =
      activeCategory === "All"
        ? searched
        : searched.filter((p) => p.category === activeCategory);

    if (sortBy === "price_asc") {
      return [...list].sort(
        (a, b) => (a.variants[0]?.pricePkr ?? 0) - (b.variants[0]?.pricePkr ?? 0),
      );
    }
    if (sortBy === "price_desc") {
      return [...list].sort(
        (a, b) => (b.variants[0]?.pricePkr ?? 0) - (a.variants[0]?.pricePkr ?? 0),
      );
    }
    return list;
  }, [activeCategory, fuse, initialProducts, searchQuery, sortBy]);

  const toggleWishlist = (id: string, title: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      toast.success(
        exists ? `Removed ${title} from wishlist` : `Saved ${title} to wishlist`,
      );
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  return (
    <section
      id="products"
      className="relative border-t border-slate-200 bg-white py-16 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              02 / RECOMMENDED PLANS &amp; LIVE CATALOG
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Brands &amp; subscription plans with clear warranty.
            </h2>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
            {(["PKR", "USD"] as const).map((cur) => (
              <button
                key={cur}
                type="button"
                onClick={() => setCurrency(cur)}
                className={cn(
                  "rounded-full px-3.5 py-1.5 font-mono text-xs font-bold transition-colors",
                  currency === cur
                    ? "bg-primary text-primary-foreground"
                    : "text-slate-600 hover:text-slate-900",
                )}
              >
                {cur}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter by category"
            className="flex flex-wrap gap-2"
          >
            {categories.map((cat) => {
              const isActive = cat === activeCategory;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-all",
                    isActive
                      ? "border-primary bg-primary font-bold text-primary-foreground"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900",
                  )}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Instant search plans..."
                className="h-10 rounded-full border border-slate-200 bg-slate-50 pl-9 pr-4 text-xs text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none"
              />
            </div>

            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "featured" | "price_asc" | "price_desc")
              }
              className="h-10 rounded-full border border-slate-200 bg-slate-50 px-4 font-mono text-xs text-slate-800 focus:border-primary focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product, index) => {
            const activeIdx = selectedVariantMap[product.id] ?? 0;
            const variant = product.variants[activeIdx] ?? product.variants[0];
            if (!variant) return null;

            const isSoldOut = variant.availableStock === 0;
            const isLowStock =
              variant.availableStock > 0 &&
              variant.availableStock <= variant.lowStockThreshold;
            const stockPercent =
              variant.availableStock < 0
                ? 100
                : Math.min(100, Math.max(8, variant.availableStock * 10));
            const isWishlisted = wishlist.includes(product.id);

            return (
              <motion.article
                key={product.id}
                id={product.id}
                layout={!prefersReduced}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.5,
                  ease: REVEAL_EASE,
                  delay: index * 0.04,
                }}
                whileHover={
                  prefersReduced
                    ? undefined
                    : { y: -5, rotateX: 1.5, rotateY: -1.5 }
                }
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:border-primary/50 hover:shadow-xl hover:shadow-indigo-500/10"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-indigo-50">
                  <Link
                    href={`/products/${product.slug}`}
                    data-cursor="media"
                    data-cursor-text="VIEW"
                    className="block h-full w-full"
                  >
                    <Image
                      src={product.image}
                      alt={`${product.title} — ${product.category}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </Link>

                  <div className="absolute left-3.5 top-3.5 flex items-center gap-2">
                    <Badge className="border border-slate-200 bg-white/95 font-mono text-[10px] uppercase tracking-wider text-slate-800 shadow-xs">
                      {product.category}
                    </Badge>
                    {variant.isBestValue && (
                      <Badge className="animate-pulse border border-amber-300 bg-amber-100 font-mono text-[10px] font-bold uppercase text-amber-800">
                        Best Value
                      </Badge>
                    )}
                  </div>

                  <button
                    type="button"
                    aria-label={`Save ${product.title} to wishlist`}
                    onClick={() => toggleWishlist(product.id, product.title)}
                    className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-xs transition-colors hover:border-primary"
                  >
                    <Heart
                      className={cn(
                        "h-3.5 w-3.5",
                        isWishlisted && "fill-primary text-primary",
                      )}
                    />
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <Link
                        href={`/products/${product.slug}`}
                        className="font-display text-xl font-bold tracking-tight text-slate-900 hover:text-primary"
                      >
                        {product.title}
                      </Link>
                      <span className="shrink-0 font-display text-xl font-bold tabular-nums text-primary">
                        {currency === "PKR"
                          ? `Rs ${variant.pricePkr.toLocaleString()}`
                          : `$${variant.priceUsd.toFixed(2)}`}
                      </span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                      {product.subtitle}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {product.variants.map((v, vIdx) => {
                        const selected = vIdx === activeIdx;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() =>
                              setSelectedVariantMap((prev) => ({
                                ...prev,
                                [product.id]: vIdx,
                              }))
                            }
                            className={cn(
                              "rounded-full border px-2.5 py-1 font-mono text-[10px] transition-all",
                              selected
                                ? "border-primary bg-indigo-50 font-bold text-primary"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:text-slate-900",
                            )}
                          >
                            {v.durationMonths}M
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4 space-y-1.5">
                      <div className="flex items-center justify-between font-mono text-[10px]">
                        <span
                          className={cn(
                            isSoldOut
                              ? "font-bold text-red-600"
                              : isLowStock
                                ? "animate-pulse font-bold text-amber-600"
                                : "text-slate-500",
                          )}
                        >
                          {isSoldOut
                            ? "Sold Out"
                            : isLowStock
                              ? `Only ${variant.availableStock} left`
                              : variant.availableStock < 0
                                ? product.deliveryTimeLabel
                                : `${variant.availableStock} in stock`}
                        </span>
                        <span className="font-semibold text-slate-600">
                          {variant.warrantyDays}d warranty
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={cn(
                            "h-full transition-all duration-500",
                            isSoldOut
                              ? "bg-red-500"
                              : isLowStock
                                ? "bg-amber-500"
                                : "bg-primary",
                          )}
                          style={{ width: `${isSoldOut ? 0 : stockPercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                    <Link
                      href={`/products/${product.slug}`}
                      className="font-mono text-xs font-medium text-slate-500 hover:text-primary"
                    >
                      Plan Details
                    </Link>

                    {isSoldOut ? (
                      <button
                        type="button"
                        onClick={() =>
                          toast.info(
                            `Added to restock waitlist for ${product.title} (${variant.label}).`,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate-800 hover:border-primary hover:text-primary"
                      >
                        <Bell className="h-3 w-3" />
                        Notify Me
                      </button>
                    ) : (
                      <Link
                        href={`/checkout?product=${encodeURIComponent(product.slug)}&variant=${encodeURIComponent(variant.id)}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-wider text-primary-foreground transition-transform hover:scale-[1.03] active:scale-[0.97]"
                      >
                        <Sparkles className="h-3 w-3" />
                        Buy Plan
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
