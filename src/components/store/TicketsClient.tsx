"use client";

import { useState } from "react";
import { Loader2, MessageSquarePlus, Send } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TicketItem {
  id: string;
  ticketNumber: string;
  subject: string;
  status: string;
  messages: Array<{
    id: string;
    senderRole: string;
    body: string;
  }>;
}

export function TicketsClient({
  initialTickets,
  defaultPlanId,
}: {
  initialTickets: TicketItem[];
  defaultPlanId?: string;
}) {
  const [tickets, setTickets] = useState(initialTickets);
  const [subject, setSubject] = useState(
    defaultPlanId ? "Warranty Replacement Request" : "",
  );
  const [message, setMessage] = useState("");
  const [proof, setProof] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);

    try {
      if (defaultPlanId) {
        const fd = new FormData();
        fd.append("activePlanId", defaultPlanId);
        fd.append("reason", message);
        if (proof) fd.append("proof", proof);

        const res = await fetch("/api/replacements", { method: "POST", body: fd });
        const data = (await res.json()) as {
          ok?: boolean;
          ticketNumber?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          toast.error(data.error || "Replacement request failed.");
          return;
        }
        toast.success(`Replacement ticket ${data.ticketNumber} created.`);
      } else {
        const res = await fetch("/api/tickets", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject, message }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          ticketNumber?: string;
          ticketId?: string;
          error?: string;
        };
        if (!res.ok || !data.ok) {
          toast.error(data.error || "Unable to open ticket.");
          return;
        }
        toast.success(`Ticket ${data.ticketNumber} opened.`);
        setTickets((prev) => [
          {
            id: data.ticketId || String(Date.now()),
            ticketNumber: data.ticketNumber || "TKT-NEW",
            subject,
            status: "open",
            messages: [{ id: "m1", senderRole: "customer", body: message }],
          },
          ...prev,
        ]);
      }
      setSubject("");
      setMessage("");
      setProof(null);
    } catch {
      toast.error("Network error.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReply = async (ticketId: string) => {
    const body = (replyMap[ticketId] || "").trim();
    if (body.length < 2) return;

    const res = await fetch(`/api/tickets/${ticketId}/reply`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: body }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      toast.error(data.error || "Reply failed.");
      return;
    }

    setTickets((prev) =>
      prev.map((t) =>
        t.id === ticketId
          ? {
              ...t,
              messages: [
                ...t.messages,
                { id: String(Date.now()), senderRole: "customer", body },
              ],
            }
          : t,
      ),
    );
    setReplyMap((prev) => ({ ...prev, [ticketId]: "" }));
    toast.success("Reply sent.");
  };

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-white/10 bg-card p-6 lg:col-span-5"
      >
        <h2 className="flex items-center gap-2 font-display text-xl font-bold text-foreground">
          <MessageSquarePlus className="h-5 w-5 text-primary" />
          {defaultPlanId ? "Request Warranty Replacement" : "Open Support Ticket"}
        </h2>

        {!defaultPlanId && (
          <div className="space-y-2">
            <Label htmlFor="ticket-subject">Subject</Label>
            <Input
              id="ticket-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Need help activating my plan"
              className="h-11 border-white/15 bg-background/60"
              required
            />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="ticket-body">
            {defaultPlanId ? "Reason & Error Details" : "Message"}
          </Label>
          <Textarea
            id="ticket-body"
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe the issue clearly..."
            className="border-white/15 bg-background/60"
            required
          />
        </div>

        {defaultPlanId && (
          <div className="space-y-2">
            <Label htmlFor="replacement-proof">Screenshot Proof (optional)</Label>
            <input
              id="replacement-proof"
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(e) => setProof(e.target.files?.[0] ?? null)}
              className="text-xs text-muted-foreground"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit"
          )}
        </button>
      </form>

      <div className="space-y-4 lg:col-span-7">
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-card p-8 text-sm text-muted-foreground">
            No support tickets yet.
          </div>
        ) : (
          tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="rounded-2xl border border-white/10 bg-card p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs text-primary">
                  {ticket.ticketNumber}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-foreground">
                  {ticket.status.replace("_", " ")}
                </span>
              </div>
              <h3 className="mt-2 font-display text-lg font-bold text-foreground">
                {ticket.subject}
              </h3>

              <div className="mt-4 space-y-2.5 border-t border-white/10 pt-4">
                {ticket.messages.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl bg-[#0D0D12] px-4 py-3 text-xs"
                  >
                    <span className="font-mono text-[10px] uppercase text-primary">
                      {m.senderRole}
                    </span>
                    <p className="mt-1 text-foreground/90">{m.body}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <Input
                  value={replyMap[ticket.id] || ""}
                  onChange={(e) =>
                    setReplyMap((prev) => ({
                      ...prev,
                      [ticket.id]: e.target.value,
                    }))
                  }
                  placeholder="Write a reply..."
                  className="h-10 border-white/15 bg-background/60 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleReply(ticket.id)}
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
