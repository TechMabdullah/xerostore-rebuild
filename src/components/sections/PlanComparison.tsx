"use client";

import { useState } from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const COLUMNS = [
  {
    name: "Shared Slot",
    priceHint: "From Rs 490/mo",
    badge: "Budget Pick",
    features: {
      delivery: "Instant on approval",
      email: "Store-provided profile",
      warranty: "Per-plan warranty",
      renewal: "1-click renew",
      privateLogin: false,
    },
  },
  {
    name: "Private Account",
    priceHint: "From Rs 1,450/mo",
    badge: "Most Popular",
    features: {
      delivery: "Instant credentials",
      email: "Dedicated private login",
      warranty: "Full term replacement",
      renewal: "1-click renew",
      privateLogin: true,
    },
  },
  {
    name: "Own-Email Activation",
    priceHint: "From Rs 3,600/yr",
    badge: "Best Long-Term",
    features: {
      delivery: "15–45 mins manual",
      email: "Your own personal email",
      warranty: "Full term replacement",
      renewal: "Seamless extension",
      privateLogin: true,
    },
  },
];

const ROWS: Array<{ key: keyof (typeof COLUMNS)[number]["features"]; label: string }> = [
  { key: "delivery", label: "Delivery Speed" },
  { key: "email", label: "Account Ownership" },
  { key: "warranty", label: "Warranty Coverage" },
  { key: "renewal", label: "Renewal Flow" },
  { key: "privateLogin", label: "Dedicated Private Access" },
];

export function PlanComparison() {
  const [hoveredCol, setHoveredCol] = useState<number | null>(1);

  return (
    <section className="band-lavender relative border-t border-slate-200 py-14 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-10">
        <div className="max-w-2xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            03 / PLAN TYPES COMPARED
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            Pick the access tier that fits your workflow.
          </h2>
        </div>

        {/* Mobile Stacked Comparison Cards (no horizontal overflow) */}
        <div className="mt-8 grid grid-cols-1 gap-4 md:hidden">
          {COLUMNS.map((col) => (
            <div
              key={col.name}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-primary">
                {col.badge}
              </span>
              <div className="mt-2 flex items-baseline justify-between">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {col.name}
                </h3>
                <span className="font-mono text-xs font-semibold text-primary">
                  {col.priceHint}
                </span>
              </div>
              <dl className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                {ROWS.map((row) => {
                  const val = col.features[row.key];
                  return (
                    <div key={row.key} className="flex items-center justify-between gap-2">
                      <dt className="text-slate-500">{row.label}</dt>
                      <dd className="font-medium text-slate-800">
                        {typeof val === "boolean" ? (val ? "Yes" : "No") : val}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          ))}
        </div>

        {/* Desktop Comparison Table */}
        <div className="mt-12 hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm md:block">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="p-6 font-mono text-xs uppercase tracking-wider text-slate-500">
                  Feature
                </th>
                {COLUMNS.map((col, idx) => (
                  <th
                    key={col.name}
                    onMouseEnter={() => setHoveredCol(idx)}
                    className={cn(
                      "p-6 transition-colors",
                      hoveredCol === idx && "bg-indigo-50/70",
                    )}
                  >
                    <span className="inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-primary">
                      {col.badge}
                    </span>
                    <div className="mt-2 font-display text-xl font-bold text-slate-900">
                      {col.name}
                    </div>
                    <div className="mt-0.5 font-mono text-xs text-slate-500">
                      {col.priceHint}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => (
                <tr key={row.key} className="border-b border-slate-100 last:border-b-0">
                  <td className="p-5 font-medium text-slate-800">
                    {row.label}
                  </td>
                  {COLUMNS.map((col, idx) => {
                    const val = col.features[row.key];
                    return (
                      <td
                        key={`${col.name}-${row.key}`}
                        onMouseEnter={() => setHoveredCol(idx)}
                        className={cn(
                          "p-5 text-slate-600 transition-colors",
                          hoveredCol === idx && "bg-indigo-50/70 text-slate-900",
                        )}
                      >
                        {typeof val === "boolean" ? (
                          val ? (
                            <Check className="h-4 w-4 text-primary" />
                          ) : (
                            <Minus className="h-4 w-4 text-slate-300" />
                          )
                        ) : (
                          <span>{val}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
