"use client";

import siteContent from "@/content/site-content.json";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function FAQ() {
  const { faq } = siteContent;

  return (
    <section id="faq" className="relative border-t border-slate-200 bg-white py-16 sm:py-24 lg:py-28">
      <div className="mx-auto max-w-4xl px-6 sm:px-10">
        <div className="text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {faq.eyebrow}
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
            {faq.heading}
          </h2>
        </div>

        <Accordion className="mt-12 space-y-3">
          {faq.items.map((item, idx) => (
            <AccordionItem
              key={item.question}
              value={`faq-${idx}`}
              className="rounded-2xl border border-slate-200 bg-[#F8FAFC] px-6 data-[state=open]:border-primary/50 data-[state=open]:bg-white"
            >
              <AccordionTrigger className="py-5 text-left font-display text-base font-semibold text-slate-900 hover:text-primary hover:no-underline sm:text-lg">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="pb-5 text-sm leading-relaxed text-slate-600 sm:text-base">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}
