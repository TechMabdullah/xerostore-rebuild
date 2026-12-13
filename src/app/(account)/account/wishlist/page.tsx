import Link from "next/link";
import { Heart } from "lucide-react";

export default function AccountWishlistPage() {
  return (
    <section className="mx-auto max-w-4xl px-6 pt-28 pb-24 sm:px-10">
      <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
        SAVED PLANS
      </span>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">
        Wishlist
      </h1>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <Heart className="mx-auto h-10 w-10 text-primary" />
        <p className="mt-4 text-sm text-slate-600">
          Tap the heart icon on any plan card in the catalog to save it here for
          quick checkout.
        </p>
        <Link
          href="/products"
          className="mt-5 inline-flex rounded-full bg-primary px-6 py-2.5 text-xs font-bold uppercase text-primary-foreground"
        >
          Browse Catalog
        </Link>
      </div>
    </section>
  );
}
