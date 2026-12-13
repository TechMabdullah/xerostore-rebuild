"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import siteContent from "@/content/site-content.json";
import { contactSchema, type ContactFormValues } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { MagneticButton } from "@/components/motion/MagneticButton";

export function ContactSection({ defaultService }: { defaultService?: string }) {
  const { contact } = siteContent;
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      service: defaultService || "Plan & Subscription Inquiry",
      budget: "PKR",
      message: "",
      website: "",
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        toast.error(data.error || "Unable to send message. Please try again.");
        return;
      }

      setSubmitted(true);
      toast.success("Message received. We will reply within 24 hours.");
      reset();
    } catch {
      toast.error("Network error. Please check your connection.");
    }
  };

  return (
    <section id="contact" className="relative border-t border-slate-200 bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.22em] text-primary">
              {contact.eyebrow}
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
              Need help with an order or bulk plan?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {contact.subheading}
            </p>

            <div className="mt-8 space-y-4 border-t border-slate-200 pt-6 font-mono text-xs text-slate-500">
              <div>
                <span className="block text-slate-400">DIRECT EMAIL</span>
                <a
                  href={`mailto:${siteContent.brand.email}`}
                  className="mt-1 inline-block text-sm font-semibold text-slate-900 hover:text-primary"
                >
                  {siteContent.brand.email}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 shadow-xs sm:p-10">
              {submitted ? (
                <div className="flex flex-col items-start gap-4 py-10">
                  <CheckCircle2 className="h-10 w-10 text-primary" />
                  <h3 className="font-display text-2xl font-bold text-slate-900">
                    Message Sent Successfully
                  </h3>
                  <p className="text-sm text-slate-600">
                    Thank you for reaching out to XEROKHANN. We&apos;ll reply
                    within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 rounded-full border border-slate-300 bg-white px-5 py-2 font-mono text-xs uppercase tracking-wider text-slate-800 hover:border-primary hover:text-primary"
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  noValidate
                  className="space-y-5"
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[9999px] opacity-0"
                  >
                    <input type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="contact-name" className="text-slate-700">Your Name</Label>
                      <Input
                        id="contact-name"
                        placeholder="Zain Khan"
                        className="h-11 border-slate-200 bg-white text-slate-900"
                        {...register("name")}
                      />
                      {errors.name && (
                        <p className="text-xs text-red-600">{errors.name.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contact-email" className="text-slate-700">Email</Label>
                      <Input
                        id="contact-email"
                        type="email"
                        placeholder="you@domain.com"
                        className="h-11 border-slate-200 bg-white text-slate-900"
                        {...register("email")}
                      />
                      {errors.email && (
                        <p className="text-xs text-red-600">{errors.email.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-message" className="text-slate-700">Message</Label>
                    <Textarea
                      id="contact-message"
                      rows={4}
                      placeholder="Share your question, order number, or bulk plan request..."
                      className="border-slate-200 bg-white text-slate-900"
                      {...register("message")}
                    />
                    {errors.message && (
                      <p className="text-xs text-red-600">{errors.message.message}</p>
                    )}
                  </div>

                  <MagneticButton>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 text-xs font-bold uppercase tracking-wider text-primary-foreground transition-transform hover:scale-[1.02] disabled:opacity-60"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </MagneticButton>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
