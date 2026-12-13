"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import siteContent from "@/content/site-content.json";
import { GSAP_REVEAL_EASE } from "@/lib/motion-tokens";

gsap.registerPlugin(ScrollTrigger);

export function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const { services } = siteContent;

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".zk-service-card", {
        y: 36,
        opacity: 0,
        duration: 0.75,
        stagger: 0.1,
        ease: GSAP_REVEAL_EASE,
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 78%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative border-t border-white/10 py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-primary">
              {services.eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
              {services.heading}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
            {services.subheading}
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          {services.items.map((item) => (
            <article
              key={item.id}
              className="zk-service-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-card p-8 transition-colors duration-300 hover:border-primary/40 hover:bg-surface-elevated"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-primary">
                    {item.index}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[11px] text-muted-foreground">
                    {item.turnaround}
                  </span>
                </div>

                <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-3xl">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {item.summary}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="flex flex-wrap gap-2">
                  {item.deliverables.map((del) => (
                    <span
                      key={del}
                      className="rounded-md bg-white/5 px-2.5 py-1 font-mono text-[11px] text-foreground/80"
                    >
                      {del}
                    </span>
                  ))}
                </div>
                <Link
                  href="/contact"
                  aria-label={`Inquire about ${item.title}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-foreground transition-all group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
