"use client";

import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";

interface AdminTicket {
  id: string;
  ticketNumber: string;
  subject: string;
  status: string;
  messages: Array<{
    id: string;
    senderRole: string;
    body: string;
    isInternalNote?: boolean;
  }>;
}

export default function AdminTicketsPage() {
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [noteMap, setNoteMap] = useState<Record<string, boolean>>({});

  useEffect(() => {
    fetch("/api/tickets")
      .then((r) => r.json())
      .then((d: { ok?: boolean; tickets?: AdminTicket[] }) => {
        if (d.ok && d.tickets) setTickets(d.tickets);
      });
  }, []);

  const handleReply = async (ticketId: string) => {
    const message = (replyMap[ticketId] || "").trim();
    if (message.length < 2) return;
    const isInternalNote = Boolean(noteMap[ticketId]);

    const res = await fetch(`/api/tickets/${ticketId}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, isInternalNote }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      toast.error(data.error || "Failed.");
      return;
    }

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: String(Date.now()),
                  senderRole: "admin",
                  body: message,
                  isInternalNote,
                },
              ],
            }
          : t,
      ),
    );
    setReplyMap((prev) => ({ ...prev, [ticketId]: "" }));
    toast.success(isInternalNote ? "Internal note saved." : "Reply emailed.");
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-foreground">
        Support Tickets Inbox
      </h1>
      <div className="mt-6 space-y-4">
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-card p-8 text-sm text-muted-foreground">
            No support tickets found.
          </div>
        ) : (
          tickets.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl border border-white/10 bg-card p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-primary">
                  {t.ticketNumber}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase">
                  {t.status}
                </span>
              </div>
              <h2 className="mt-1 font-display text-lg font-bold text-foreground">
                {t.subject}
              </h2>

              <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
                {t.messages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl bg-[#0D0D12] px-4 py-2.5 text-xs"
                  >
                    <span className="font-mono text-[10px] uppercase text-primary">
                      {m.senderRole}
                      {m.isInternalNote ? " (INTERNAL NOTE)" : ""}
                    </span>
                    <p className="mt-1 text-foreground/90">{m.body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Input
                  value={replyMap[t.id] || ""}
                  onChange={(e) =>
                    setReplyMap((p) => ({ ...p, [t.id]: e.target.value }))
                  }
                  placeholder="Write reply or internal note..."
                  className="h-10 flex-1 border-white/15 bg-background/60 text-xs"
                />
                <label className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={Boolean(noteMap[t.id])}
                    onChange={(e) =>
                      setNoteMap((p) => ({ ...p, [t.id]: e.target.checked }))
                    }
                  />
                  Internal
                </label>
                <button
                  type="button"
                  onClick={() => handleReply(t.id)}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full bg-primary px-4 font-mono text-xs font-bold text-primary-foreground"
                >
                  <Send className="h-3.5 w-3.5" />
                  Send
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
