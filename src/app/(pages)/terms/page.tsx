import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of Service for ZEROKHANN digital goods store.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-6 pt-32 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        LEGAL // TERMS
      </span>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        Terms of Service
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          By placing an order on ZEROKHANN, you agree to use delivered accounts,
          shared slots, and license keys strictly in accordance with the plan
          rules displayed at checkout.
        </p>
        <p>
          Changing passwords on shared-slot accounts or sharing private
          credentials voids your replacement warranty. ZEROKHANN is an
          independent reseller and is not officially affiliated with any
          third-party brand listed in our catalog.
        </p>
      </div>
    </article>
  );
}
