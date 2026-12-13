"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Loader2, MessageCircle, Send, Sparkles, X } from "lucide-react";

export function FloatingDock() {
  const [open, setOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<
    Array<{ role: "user" | "bot"; text: string }>
  >([
    {
      role: "bot",
      text: "Hi! Ask me about XEROKHANN plans, PKR/USDT deposits, delivery speed, or warranty.",
    },
  ]);

  useEffect(() => {
    let timeoutId: number;
    const onScroll = () => {
      setScrolling(true);
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => setScrolling(false), 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(
    /[^\d]/g,
    "",
  );
  const whatsappHref = number
    ? `https://wa.me/${number}?text=${encodeURIComponent("Hi XEROKHANN, I need help with a plan or deposit.")}`
    : "/contact";

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: q }),
      });
      const data = (await res.json()) as { ok?: boolean; reply?: string };
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text:
            data.reply ||
            "Please open a Support Ticket or reach us on WhatsApp.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Unable to reach assistant right now." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed bottom-20 right-3 z-40 flex flex-col items-end gap-2 transition-opacity duration-300 md:bottom-4 md:right-4"
      style={{ opacity: scrolling && !open && !chatOpen ? 0.35 : 1 }}
    >
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="mb-2 flex h-80 w-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white/95 shadow-2xl backdrop-blur-xl sm:w-96"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
              <div className="flex items-center gap-2 font-display text-sm font-bold text-slate-900">
                <Bot className="h-4 w-4 text-primary" />
                XERO Assistant
              </div>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close assistant"
                className="text-slate-400 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={
                    m.role === "user"
                      ? "ml-8 rounded-xl bg-primary px-3 py-2 text-primary-foreground"
                      : "mr-8 rounded-xl bg-slate-100 px-3 py-2 text-slate-800"
                  }
                >
                  {m.text}
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-1.5 text-slate-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  Thinking...
                </div>
              )}
            </div>

            <form
              onSubmit={sendMessage}
              className="flex gap-2 border-t border-slate-100 p-2.5"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about plans, PKR, warranty..."
                className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                disabled={loading}
                aria-label="Send"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}

        {open && !chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="flex flex-col items-end gap-2"
          >
            <button
              type="button"
              onClick={() => {
                setChatOpen(true);
                setOpen(false);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2 font-mono text-xs font-semibold text-slate-800 shadow-lg backdrop-blur-xl hover:border-primary"
            >
              <Bot className="h-3.5 w-3.5 text-primary" />
              XERO Assistant
            </button>
            <a
              href={whatsappHref}
              target={number ? "_blank" : undefined}
              rel={number ? "noreferrer" : undefined}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2 font-mono text-xs font-semibold text-slate-800 shadow-lg backdrop-blur-xl hover:border-emerald-500"
            >
              <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
              WhatsApp Live Help
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-label="Toggle support dock"
        className="inline-flex h-11 items-center gap-2 rounded-full border border-indigo-200 bg-white/95 px-4 font-mono text-xs font-bold text-slate-900 shadow-lg backdrop-blur-xl transition-transform hover:scale-105"
      >
        {open ? (
          <X className="h-4 w-4 text-primary" />
        ) : (
          <Sparkles className="h-4 w-4 text-primary" />
        )}
        <span className="hidden sm:inline">{open ? "Close" : "Help & AI"}</span>
      </button>
    </div>
  );
}
