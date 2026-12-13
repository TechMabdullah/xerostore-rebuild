"use client";

import { MessageCircle } from "lucide-react";

export function WhatsAppButton() {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
    /[^\d]/g,
    "",
  );
  const href = number
    ? `https://wa.me/${number}?text=${encodeURIComponent("Hi ZEROKHANN, I need help with a plan or order.")}`
    : "/contact";

  return (
    <a
      href={href}
      target={number ? "_blank" : undefined}
      rel={number ? "noreferrer" : undefined}
      aria-label="Order help on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-[#121217]/95 px-4 py-2.5 font-mono text-xs font-semibold text-primary shadow-2xl backdrop-blur-xl transition-transform hover:scale-105"
    >
      <MessageCircle className="h-4 w-4" />
      <span className="hidden sm:inline">Order Help</span>
    </a>
  );
}
