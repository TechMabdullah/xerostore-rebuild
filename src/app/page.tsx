import { Hero } from "@/components/sections/Hero";
import { TrustMarquee } from "@/components/sections/TrustMarquee";
import { HowItWorks } from "@/components/sections/HowItWorks";
import { Products } from "@/components/sections/Products";
import { PlanComparison } from "@/components/sections/PlanComparison";
import { Stats } from "@/components/sections/Stats";
import { Testimonials } from "@/components/sections/Testimonials";
import { FAQ } from "@/components/sections/FAQ";
import { CTA } from "@/components/sections/CTA";
import { ContactSection } from "@/components/sections/ContactSection";
import { NewsletterSection } from "@/components/sections/NewsletterSection";
import { getCatalogProducts } from "@/lib/catalog-data";

export default async function HomePage() {
  const products = await getCatalogProducts();

  return (
    <>
      <Hero />
      <TrustMarquee />
      <HowItWorks />
      <Products initialProducts={products} />
      <PlanComparison />
      <Stats />
      <Testimonials />
      <FAQ />
      <CTA />
      <ContactSection />
      <NewsletterSection />
    </>
  );
}
