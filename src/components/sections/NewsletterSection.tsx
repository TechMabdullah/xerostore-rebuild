"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import siteContent from "@/content/site-content.json";
import {
  newsletterSchema,
  type NewsletterFormValues,
} from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { MascotSVG } from "@/components/motion/MascotSVG";
import { cn } from "@/lib/utils";

const PREF_OPTIONS = [
  { id: "new_plans", label: "New Plans" },
  { id: "price_drops", label: "Price Drops" },
  { id: "tips_updates", label: "Tips & Updates" },
];

export function NewsletterSection() {
  const { newsletter } = siteContent;
  const [status, setStatus] = useState<"idle" | "pending" | "active">("idle");
  const [prefs, setPrefs] = useState<string[]>(["new_plans", "price_drops"]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterFormValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "", website: "" },
  });

  const togglePref = (id: string) => {
    setPrefs((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    );
  };

  const onSubmit = async (values: NewsletterFormValues) => {
    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, preferences: prefs }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        status?: "pending" | "active";
        error?: string;
      };

      if (!res.ok || !data.ok) {
        toast.error(data.error || "Subscription failed. Please try again.");
        return;
      }

      setStatus(data.status || "pending");
      toast.success(
        data.status === "active"
          ? "You're already subscribed!"
          : "Check your inbox to confirm and unlock your 10% welcome coupon.",
      );
      reset();
    } catch {
      toast.error("Network error. Please try again.");
    }
  };

  return (
    <section className="band-lavender relative border-t border-slate-200 py-16 sm:py-20">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-6 sm:px-10 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            {newsletter.eyebrow}
          </span>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Get notified on new plans, price drops &amp; restocks.
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Double opt-in with a single-use 10% welcome coupon. Unsubscribe
            anytime in one click.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            {PREF_OPTIONS.map((opt) => {
              const active = prefs.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => togglePref(opt.id)}
                  className={cn(
                    "rounded-full border px-3 py-1 font-mono text-[11px] transition-colors",
                    active
                      ? "border-primary bg-indigo-100 font-semibold text-primary"
                      : "border-slate-200 bg-white text-slate-600",
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex w-full max-w-md items-center gap-4">
          {status !== "idle" && (
            <MascotSVG state="success" className="hidden h-20 w-20 shrink-0 sm:block" />
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="w-full flex-1">
            <div aria-hidden="true" className="pointer-events-none absolute -left-[9999px] opacity-0">
              <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="email"
                aria-label="Email address for newsletter"
                placeholder="you@domain.com"
                className="h-12 flex-1 rounded-full border-slate-200 bg-white px-5 text-slate-900"
                {...register("email")}
              />
              <button
                type="submit"
                disabled={isSubmitting || status !== "idle"}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-primary px-6 text-xs font-bold uppercase tracking-wider text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-75"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : status !== "idle" ? (
                  <>
                    {status === "pending" ? "Confirm Inbox" : "Subscribed"}
                    <Check className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    Subscribe
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>
            {errors.email && (
              <p className="mt-2 pl-4 text-xs text-red-600">{errors.email.message}</p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
