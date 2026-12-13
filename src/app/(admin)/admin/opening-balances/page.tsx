"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function AdminOpeningBalancesPage() {
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState<{
    validRows: number;
    totalPkr: number;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const parseCsv = () =>
    csvText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [email, amount] = line.split(",").map((s) => s.trim());
        return { email: email || "", amountPkr: Number(amount) || 0 };
      });

  const handlePreview = async () => {
    const rows = parseCsv();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/opening-balances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, dryRun: true }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        validRows?: number;
        totalPkr?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Preview failed.");
        return;
      }
      setPreview({
        validRows: data.validRows || 0,
        totalPkr: data.totalPkr || 0,
      });
    } finally {
      setBusy(false);
    }
  };

  const handleCommit = async () => {
    const rows = parseCsv();
    setBusy(true);
    try {
      const res = await fetch("/api/admin/opening-balances", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rows, dryRun: false }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        creditedCount?: number;
        duplicateCount?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Import failed.");
        return;
      }
      toast.success(
        `Credited ${data.creditedCount} wallet(s); skipped ${data.duplicateCount} duplicate(s).`,
      );
      setCsvText("");
      setPreview(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-slate-900">
          Opening Balance CSV Import
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Credit opening PKR balances through the append-only ledger with
          idempotent duplicate protection.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <Label htmlFor="ob-csv">Paste CSV (`email,amountPkr` per line)</Label>
        <Textarea
          id="ob-csv"
          rows={6}
          value={csvText}
          onChange={(e) => {
            setCsvText(e.target.value);
            setPreview(null);
          }}
          placeholder={"customer1@example.com,2500\ncustomer2@example.com,1000"}
          className="border-slate-200 bg-slate-50 font-mono text-xs text-slate-900"
        />

        {preview && (
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 font-mono text-xs text-primary">
            Preview: {preview.validRows} valid row(s) · Total Rs{" "}
            {preview.totalPkr.toLocaleString()}
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy || !csvText.trim()}
            onClick={handlePreview}
            className="rounded-full border border-slate-300 bg-white px-5 py-2.5 font-mono text-xs font-semibold text-slate-800 hover:border-primary disabled:opacity-50"
          >
            Preview CSV
          </button>
          <button
            type="button"
            disabled={busy || !preview}
            onClick={handleCommit}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-2.5 font-mono text-xs font-bold uppercase text-primary-foreground disabled:opacity-50"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            Commit Opening Balances
          </button>
        </div>
      </div>
    </div>
  );
}
