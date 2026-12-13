import type { Metadata } from "next";
import { Products } from "@/components/sections/Products";
import { PlanComparison } from "@/components/sections/PlanComparison";
import { Testimonials } from "@/components/sections/Testimonials";
import { NewsletterSection } from "@/components/sections/NewsletterSection";
import { getCatalogProducts } from "@/lib/catalog-data";

export const metadata: Metadata = {
  title: "Digital Plans & Keys",
  description:
    "Browse instant subscription plans, shared slots, private accounts, and verified license keys at ZEROKHANN.",
};

export default async function ProductsPage() {
  const products = await getCatalogProducts();

  return (
    <div className="pt-20">
      <Products initialProducts={products} />
      <PlanComparison />
      <Testimonials />
      <NewsletterSection />
    </div>
  );
}
