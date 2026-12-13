"use client";

import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CouponRow {
  id: string;
  code: string;
  type: string;
  value: number;
  usedCount: number;
  maxUses: number;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("15");

  const load = () => {
    fetch("/api/admin/coupons")
      .then((r) => r.json())
      .then((d: { ok?: boolean; coupons?: CouponRow[] }) => {
        if (d.ok && d.coupons) setCoupons(d.coupons);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        type,
        value: Number(value) || 10,
        minSpendPkr: 0,
        maxUses: 0,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      toast.error(data.error || "Failed.");
      return;
    }
    toast.success(`Coupon ${code.toUpperCase()} created!`);
    setCode("");
    load();
  };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-bold text-foreground">
        Coupons Engine
      </h1>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-card p-6 sm:grid-cols-4 sm:items-end"
      >
        <div className="space-y-1.5">
          <Label htmlFor="cp-code">Code</Label>
          <Input
            id="cp-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ZERO20"
            className="h-10 border-white/15 bg-background/60 uppercase"
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cp-type">Type</Label>
          <select
            id="cp-type"
            value={type}
            onChange={(e) => setType(e.target.value as "percent" | "fixed")}
            className="flex h-10 w-full rounded-md border border-white/15 bg-background/60 px-3 text-xs text-foreground"
          >
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed (PKR)</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="cp-val">Value</Label>
          <Input
            id="cp-val"
            type="number"
            min={1}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="h-10 border-white/15 bg-background/60"
          />
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-primary px-5 font-mono text-xs font-bold uppercase text-primary-foreground"
        >
          <Plus className="h-3.5 w-3.5" />
          Create
        </button>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-card">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 font-mono uppercase text-muted-foreground">
              <th className="p-4">Code</th>
              <th className="p-4">Discount</th>
              <th className="p-4">Uses</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id} className="border-b border-white/10 last:border-b-0">
                <td className="p-4 font-mono font-bold text-primary">{c.code}</td>
                <td className="p-4 text-foreground">
                  {c.type === "percent" ? `${c.value}%` : `Rs ${c.value}`}
                </td>
                <td className="p-4 font-mono text-muted-foreground">
                  {c.usedCount} / {c.maxUses || "∞"}
                </td>
                <td className="p-4 font-mono text-muted-foreground">
                  {c.isActive ? "Active" : "Inactive"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
