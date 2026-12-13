import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "Privacy Policy for ZEROKHANN digital goods store.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl px-6 pt-32 pb-24 sm:px-10">
      <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
        LEGAL // PRIVACY
      </span>
      <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
        Privacy Policy
      </h1>
      <div className="mt-8 space-y-6 text-sm leading-relaxed text-muted-foreground sm:text-base">
        <p>
          We collect only the information required to authenticate your account,
          verify manual payments, deliver digital plans, and issue invoices.
          Payment screenshots and downloadable files are stored in private
          access-controlled storage and are never publicly indexed.
        </p>
        <p>
          Stored license keys and credentials are encrypted at rest with
          AES-256-GCM and revealed only to the authenticated owner of a paid
          order.
        </p>
      </div>
    </article>
  );
}
