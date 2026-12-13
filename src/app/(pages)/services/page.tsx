import type { Metadata } from "next";
import { Services } from "@/components/sections/Services";
import { FAQ } from "@/components/sections/FAQ";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Bespoke Next.js engineering, design systems, interactive 3D, and digital storefronts crafted by ZEROKHANN.",
};

export default function ServicesPage() {
  return (
    <div className="pt-20">
      <Services />
      <FAQ />
      <CTA />
    </div>
  );
}
