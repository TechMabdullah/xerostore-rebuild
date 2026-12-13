import type { Metadata } from "next";
import { PlanComparison } from "@/components/sections/PlanComparison";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "Compare Plans",
  description:
    "Compare Shared Slots, Private Accounts, and Own-Email Activations on XEROKHANN.",
};

export default function ComparePage() {
  return (
    <div className="pt-20">
      <PlanComparison />
      <CTA />
    </div>
  );
}
