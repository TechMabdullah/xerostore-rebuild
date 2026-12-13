import type { Metadata } from "next";
import { ContactSection } from "@/components/sections/ContactSection";
import { FAQ } from "@/components/sections/FAQ";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a project or request a commercial digital product license from ZEROKHANN.",
};

export default function ContactPage() {
  return (
    <div className="pt-20">
      <ContactSection />
      <FAQ />
    </div>
  );
}
