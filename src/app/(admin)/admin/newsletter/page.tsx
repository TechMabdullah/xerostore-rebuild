"use client";

import { useEffect, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface QuotaInfo {
  used: number;
  limit: number;
  remaining: number;
}

export default function AdminNewsletterPage() {
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [activeCount, setActiveCount] = useState(0);
  const [subject, setSubject] = useState("");
  const [htmlBody, setHtmlBody] = useState("");
  const [testEmail, setTestEmail] = useState("");
  const [sending, setSending] = useState(false);

  const load = () => {
    fetch("/api/admin/newsletter/campaigns")
      .then((r) => r.json())
      .then(
        (d: {
          ok?: boolean;
          quota?: QuotaInfo;
          activeSubscribers?: number;
        }) => {
          if (d.ok) {
            if (d.quota) setQuota(d.quota);
            if (typeof d.activeSubscribers === "number") {
              setActiveCount(d.activeSubscribers);
            }
          }
        },
      );
  };

  useEffect(() => {
    load();
  }, []);

  const sendCampaign = async (isTest: boolean, confirmBatch = false) => {
    if (sending) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/newsletter/campaigns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject,
          htmlBody,
          testEmail: isTest ? testEmail : undefined,
          confirmBatchOnQuotaWarning: confirmBatch,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        quotaWarning?: boolean;
        sentCount?: number;
        error?: string;
      };

      if (res.status === 409 && data.quotaWarning) {
        if (window.confirm(data.error || "Quota warning. Send batch up to limit?")) {
          setSending(false);
          await sendCampaign(false, true);
          return;
        }
      }

      if (!res.ok || !data.ok) {
        toast.error(data.error || "Send failed.");
        return;
      }

      toast.success(
        isTest
          ? `Test email sent to ${testEmail}!`
          : `Campaign sent to ${data.sentCount} subscriber(s)!`,
      );
      load();
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-foreground">
          Newsletter Campaigns
        </h1>
        {quota && (
          <p className="mt-1 font-mono text-xs text-primary">
            Active Subscribers: {activeCount} · Daily Gmail SMTP Remaining:{" "}
            {quota.remaining}/{quota.limit}
          </p>
        )}
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-card p-6">
        <div className="space-y-1.5">
          <Label htmlFor="nl-subject">Campaign Subject</Label>
          <Input
            id="nl-subject"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Flash Drop: 12-Month AI Pro Plans Restocked"
            className="h-11 border-white/15 bg-background/60"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="nl-body">HTML Body</Label>
          <Textarea
            id="nl-body"
            rows={6}
            value={htmlBody}
            onChange={(e) => setHtmlBody(e.target.value)}
            placeholder="<h2>Fresh stock just landed</h2><p>Grab your plan before slots sell out...</p>"
            className="border-white/15 bg-background/60 font-mono text-xs"
          />
        </div>

        <div className="flex flex-wrap items-end gap-3 pt-2">
          <div className="flex-1 space-y-1.5">
            <Label htmlFor="nl-test">Test Email</Label>
            <Input
              id="nl-test"
              type="email"
              value={testEmail}
              onChange={(e) => setTestEmail(e.target.value)}
              placeholder="preview@zerokhann.com"
              className="h-10 border-white/15 bg-background/60 text-xs"
            />
          </div>
          <button
            type="button"
            disabled={sending || !testEmail}
            onClick={() => sendCampaign(true)}
            className="h-10 rounded-full border border-white/15 px-5 font-mono text-xs text-foreground hover:border-primary disabled:opacity-50"
          >
            Send Test
          </button>
          <button
            type="button"
            disabled={sending || !subject || !htmlBody}
            onClick={() => sendCampaign(false)}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 font-mono text-xs font-bold uppercase text-primary-foreground disabled:opacity-50"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-3.5 w-3.5" />
            )}
            Send Campaign
          </button>
        </div>
      </div>
    </div>
  );
}
