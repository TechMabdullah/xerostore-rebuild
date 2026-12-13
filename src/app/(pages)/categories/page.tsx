import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  Cpu,
  Gamepad2,
  Music,
  Palette,
  Shield,
  Tv,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Explore AI Tools, Streaming, Music, Design & Creative, VPN & Security, and Gaming plans on XEROKHANN.",
};

const CATEGORIES = [
  {
    name: "AI Tools",
    slug: "AI Tools",
    desc: "Gemini, Claude, ChatGPT & coding assistants",
    tint: "bg-indigo-50 border-indigo-200 hover:border-indigo-400",
    iconBg: "bg-indigo-100 text-indigo-700",
    icon: Cpu,
  },
  {
    name: "Streaming",
    slug: "Streaming",
    desc: "4K HDR streaming slots & private passes",
    tint: "bg-rose-50 border-rose-200 hover:border-rose-400",
    iconBg: "bg-rose-100 text-rose-700",
    icon: Tv,
  },
  {
    name: "Music",
    slug: "Music",
    desc: "Lossless audio & ad-free individual upgrades",
    tint: "bg-emerald-50 border-emerald-200 hover:border-emerald-400",
    iconBg: "bg-emerald-100 text-emerald-700",
    icon: Music,
  },
  {
    name: "Software",
    slug: "Software",
    desc: "Design suites, team invites & productivity keys",
    tint: "bg-amber-50 border-amber-200 hover:border-amber-400",
    iconBg: "bg-amber-100 text-amber-700",
    icon: Palette,
  },
  {
    name: "VPN",
    slug: "VPN",
    desc: "Encrypted multi-device keys & security suites",
    tint: "bg-sky-50 border-sky-200 hover:border-sky-400",
    iconBg: "bg-sky-100 text-sky-700",
    icon: Shield,
  },
  {
    name: "Gaming",
    slug: "Gaming",
    desc: "Redeemable PC & console digital passes",
    tint: "bg-violet-50 border-violet-200 hover:border-violet-400",
    iconBg: "bg-violet-100 text-violet-700",
    icon: Gamepad2,
  },
];

export default function CategoriesPage() {
  return (
    <section className="mx-auto max-w-7xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
        TAXONOMY // CATEGORY → BRAND → PLAN
      </span>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
        Explore Categories
      </h1>
      <p className="mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
        Distinct curated categories with verified PKR pricing, real per-plan
        warranty, and instant wallet checkout.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          return (
            <Link
              key={cat.name}
              href={`/products?category=${encodeURIComponent(cat.slug)}`}
              className={`group flex flex-col justify-between rounded-3xl border p-8 transition-all hover:-translate-y-1 hover:shadow-lg ${cat.tint}`}
            >
              <div>
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${cat.iconBg}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-6 font-display text-2xl font-bold text-slate-900">
                  {cat.name}
                </h2>
                <p className="mt-2 text-sm text-slate-600">{cat.desc}</p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-primary">
                Browse Plans
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
