import type { Metadata } from "next";
import { Stats } from "@/components/sections/Stats";
import { Testimonials } from "@/components/sections/Testimonials";
import { CTA } from "@/components/sections/CTA";
import siteContent from "@/content/site-content.json";

export const metadata: Metadata = {
  title: "About",
  description:
    "About ZEROKHANN Studio — independent digital goods and creative engineering practice.",
};

export default function AboutPage() {
  return (
    <div className="pt-28">
      <section className="mx-auto max-w-7xl px-6 pb-20 sm:px-10">
        <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
          ABOUT THE STUDIO
        </span>
        <h1 className="mt-4 max-w-4xl font-display text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
          Built for founders and teams who care about craft down to the last
          frame.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {siteContent.brand.name} is an independent digital product and
          creative engineering studio. We design and ship commercial UI
          systems, motion kits, and bespoke flagship web applications that feel
          like luxury native software.
        </p>
      </section>
      <Stats />
      <Testimonials />
      <CTA />
    </div>
  );
}
