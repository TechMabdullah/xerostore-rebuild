"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Fuse from "fuse.js";
import { FileText, HelpCircle, Package, Search, Tag } from "lucide-react";
import siteContent from "@/content/site-content.json";
import { FALLBACK_CATALOG } from "@/lib/catalog-types";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface SearchItem {
  id: string;
  label: string;
  meta: string;
  href: string;
  group: "Plans" | "Pages" | "FAQ";
}

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const items = useMemo<SearchItem[]>(() => {
    const planItems: SearchItem[] = FALLBACK_CATALOG.map((p) => ({
      id: p.id,
      label: p.title,
      meta: `${p.category} · From Rs ${p.variants[0]?.pricePkr.toLocaleString() || ""}`,
      href: `/products/${p.slug}`,
      group: "Plans",
    }));

    const pageItems: SearchItem[] = [
      { id: "pg-home", label: "Home", meta: "Storefront", href: "/", group: "Pages" },
      { id: "pg-cats", label: "Categories", meta: "Browse", href: "/categories", group: "Pages" },
      { id: "pg-plans", label: "Live Catalog", meta: "All Plans", href: "/products", group: "Pages" },
      { id: "pg-compare", label: "Compare Plans", meta: "Comparison", href: "/compare", group: "Pages" },
      { id: "pg-account", label: "Client Vault", meta: "Dashboard", href: "/account", group: "Pages" },
      { id: "pg-wallet", label: "Wallet & Deposits", meta: "PKR & USDT", href: "/account/wallet", group: "Pages" },
    ];

    const faqItems: SearchItem[] = siteContent.faq.items.map((f, idx) => ({
      id: `faq-${idx}`,
      label: f.question,
      meta: "FAQ",
      href: "/#faq",
      group: "FAQ",
    }));

    return [...planItems, ...pageItems, ...faqItems];
  }, []);

  const fuse = useMemo(
    () =>
      new Fuse(items, {
        keys: ["label", "meta", "group"],
        threshold: 0.35,
      }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return items.slice(0, 9);
    return fuse.search(q).map((r) => r.item);
  }, [fuse, items, query]);

  const handleSelect = (href: string) => {
    onOpenChange(false);
    setQuery("");
    router.push(href);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl gap-0 overflow-hidden border-slate-200 bg-white p-0 text-slate-900 shadow-2xl">
        <DialogTitle className="sr-only">Search plans, categories, and FAQs</DialogTitle>
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-primary" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plans, categories, brands, FAQs..."
            className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          <kbd className="rounded border border-slate-200 bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No results found for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <ul className="space-y-1">
              {filtered.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item.href)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-indigo-50"
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      {item.group === "Plans" ? (
                        <Package className="h-4 w-4 shrink-0 text-primary" />
                      ) : item.group === "FAQ" ? (
                        <HelpCircle className="h-4 w-4 shrink-0 text-slate-400" />
                      ) : (
                        <FileText className="h-4 w-4 shrink-0 text-slate-400" />
                      )}
                      <span className="truncate font-medium text-slate-900">
                        {item.label}
                      </span>
                    </span>
                    <span className="ml-3 inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-[10px] text-slate-600">
                      <Tag className="h-2.5 w-2.5" />
                      {item.meta}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
