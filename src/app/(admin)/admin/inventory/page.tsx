"use client";

import { useEffect, useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface VariantRow {
  variantId: string;
  productTitle: string;
  label: string;
  deliveryType: string;
  availableSlots: number;
  lowStockThreshold: number;
}

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<VariantRow[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [batchLabel, setBatchLabel] = useState("batch-2026-12");
  const [slotCapacity, setSlotCapacity] = useState("1");
  const [rawLines, setRawLines] = useState("");
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);

  const load = () => {
    fetch("/api/admin/inventory")
      .then((r) => r.json())
      .then((d: { ok?: boolean; variants?: VariantRow[] }) => {
        if (d.ok && d.variants) {
          setVariants(d.variants);
          if (!selectedVariantId && d.variants[0]) {
            setSelectedVariantId(d.variants[0].variantId);
          }
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariantId || !rawLines.trim() || importing) return;

    const lines = rawLines
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    setImporting(true);
    try {
      const res = await fetch("/api/admin/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          variantId: selectedVariantId,
          batchLabel,
          slotCapacity: Number(slotCapacity) || 1,
          lines,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        importedCount?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Import failed.");
        return;
      }
      toast.success(`Encrypted & imported ${data.importedCount} unit(s)!`);
      setRawLines("");
      load();
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Inventory &amp; CSV Restock
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          All credentials and license keys are encrypted with AES-256-GCM on
          import.
        </p>
      </div>

      <form
        onSubmit={handleImport}
        className="space-y-4 rounded-2xl border border-white/10 bg-card p-6"
      >
        <h2 className="font-display text-lg font-bold text-foreground">
          Bulk Import Stock Units
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="inv-variant">Plan Variant</Label>
            <select
              id="inv-variant"
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              className="flex h-10 w-full rounded-md border border-white/15 bg-background/60 px-3 text-xs text-foreground"
            >
              {variants.map((v) => (
                <option key={v.variantId} value={v.variantId}>
                  {v.productTitle} — {v.label}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="inv-batch">Supplier / Batch Label</Label>
            <Input
              id="inv-batch"
              value={batchLabel}
              onChange={(e) => setBatchLabel(e.target.value)}
              className="h-10 border-white/15 bg-background/60 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="inv-slots">Slots per Unit</Label>
            <Input
              id="inv-slots"
              type="number"
              min={1}
              value={slotCapacity}
              onChange={(e) => setSlotCapacity(e.target.value)}
              className="h-10 border-white/15 bg-background/60 text-xs"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="inv-lines">
            Paste Keys / Credentials (one per line, duplicates auto-removed)
          </Label>
          <Textarea
            id="inv-lines"
            rows={5}
            value={rawLines}
            onChange={(e) => setRawLines(e.target.value)}
            placeholder={"KEY-XXXX-1111\nemail@domain.com:password123"}
            className="border-white/15 bg-background/60 font-mono text-xs"
          />
        </div>

        <button
          type="submit"
          disabled={importing}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-mono text-xs font-bold uppercase text-primary-foreground disabled:opacity-60"
        >
          {importing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          Encrypt &amp; Import
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card">
        {loading ? (
          <div className="p-6 text-sm text-muted-foreground">Loading...</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 font-mono uppercase text-muted-foreground">
                <th className="p-4">Product</th>
                <th className="p-4">Variant</th>
                <th className="p-4">Delivery</th>
                <th className="p-4">Available Slots</th>
              </tr>
            </thead>
            <tbody>
              {variants.map((v) => (
                <tr key={v.variantId} className="border-b border-white/10 last:border-b-0">
                  <td className="p-4 font-semibold text-foreground">
                    {v.productTitle}
                  </td>
                  <td className="p-4 text-muted-foreground">{v.label}</td>
                  <td className="p-4 font-mono text-muted-foreground">
                    {v.deliveryType}
                  </td>
                  <td className="p-4 font-mono font-bold text-primary">
                    {v.availableSlots}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
