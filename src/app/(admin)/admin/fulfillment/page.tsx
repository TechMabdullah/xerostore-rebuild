"use client";

import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface TaskItem {
  id: string;
  orderNumber: string;
  productTitle: string;
  variantLabel: string;
  deliveryType: string;
  customerDetails: string;
}

export default function AdminFulfillmentPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/fulfillment")
      .then((r) => r.json())
      .then((d: { ok?: boolean; tasks?: TaskItem[] }) => {
        if (d.ok && d.tasks) setTasks(d.tasks);
      })
      .finally(() => setLoading(false));
  }, []);

  const markDelivered = async (taskId: string) => {
    const deliveryNote =
      window.prompt("Optional delivery note for customer:") ||
      "Activated on your account.";
    const res = await fetch("/api/admin/fulfillment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ taskId, deliveryNote }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      toast.error(data.error || "Failed.");
      return;
    }
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    toast.success("Marked delivered and customer notified!");
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-bold text-foreground">
        Fulfillment Queue
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Own-account activations and invite links awaiting manual completion.
      </p>

      {loading ? (
        <div className="mt-8 flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          Loading tasks...
        </div>
      ) : tasks.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-white/10 bg-card p-8 text-sm text-muted-foreground">
          No pending fulfillment tasks.
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-card p-6"
            >
              <div>
                <span className="font-mono text-[10px] uppercase text-primary">
                  {task.orderNumber} · {task.deliveryType.replace("_", " ")}
                </span>
                <h2 className="mt-1 font-display text-lg font-bold text-foreground">
                  {task.productTitle} ({task.variantLabel})
                </h2>
                <p className="mt-1 font-mono text-xs text-muted-foreground">
                  Target: {task.customerDetails}
                </p>
              </div>
              <button
                type="button"
                onClick={() => markDelivered(task.id)}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 font-mono text-xs font-bold uppercase text-primary-foreground"
              >
                <Check className="h-4 w-4" />
                Mark Delivered
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
