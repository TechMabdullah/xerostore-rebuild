import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Warranty & Refund Policy",
  description:
    "ZEROKHANN replacement warranty, delivery guarantees, and refund terms for digital plans and keys.",
};

export default function WarrantyPolicyPage() {
  return (
    <article className="mx-auto max-w-4xl px-6 pt-32 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        LEGAL // WARRANTY &amp; REFUNDS
      </span>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        Warranty &amp; Refund Policy
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          Every plan and digital key sold on ZEROKHANN includes a clearly
          stated warranty period (equal to the purchased duration unless noted
          otherwise on the product page).
        </p>
        <h2 className="font-display text-xl font-bold text-foreground">
          1. Replacement Guarantee
        </h2>
        <p>
          If an account, shared slot, or invite stops working during your
          active warranty window, open a replacement request directly from your{" "}
          <strong>My Plans</strong> page with a screenshot of the error. Verified
          issues are replaced at no cost.
        </p>
        <h2 className="font-display text-xl font-bold text-foreground">
          2. Refunds
        </h2>
        <p>
          Because digital credentials and license keys cannot be revoked once
          revealed, orders are non-refundable after delivery unless ZEROKHANN is
          unable to provide a working replacement within 48 hours of a verified
          warranty claim.
        </p>
      </div>
    </article>
  );
}
