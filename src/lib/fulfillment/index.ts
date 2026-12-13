import { sendTelegramAlert } from "@/lib/telegram";

export interface SupplierFulfillInput {
  orderNumber: string;
  planSlug: string;
  supplierCode: string;
  customerEmail: string;
  requirements?: string;
}

export interface SupplierFulfillResult {
  ok: boolean;
  payload?: string;
  fallbackToManual?: boolean;
  error?: string;
}

export interface SupplierAdapter {
  name: string;
  fulfill(input: SupplierFulfillInput): Promise<SupplierFulfillResult>;
}

const defaultAdapter: SupplierAdapter = {
  name: "default-mock-or-manual",
  async fulfill(input) {
    // Placeholder adapter ready to plug into real supplier REST APIs.
    // Falls back cleanly to the manual fulfillment queue if no live endpoint is wired.
    if (!process.env.SUPPLIER_API_URL) {
      return {
        ok: false,
        fallbackToManual: true,
        error: "No live supplier endpoint configured; routed to manual queue.",
      };
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(process.env.SUPPLIER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.SUPPLIER_API_KEY || ""}`,
        },
        body: JSON.stringify(input),
        signal: controller.signal,
      });

      if (!res.ok) {
        throw new Error(`Supplier HTTP ${res.status}`);
      }

      const data = (await res.json()) as { payload?: string };
      return { ok: true, payload: data.payload || "Activated via supplier API" };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Supplier API timeout";
      await sendTelegramAlert(
        `⚠️ <b>Supplier API Failure</b>\nOrder: ${input.orderNumber}\nPlan: ${input.planSlug}\nError: ${msg}\nRouted to manual fulfillment queue.`,
      );
      return { ok: false, fallbackToManual: true, error: msg };
    } finally {
      clearTimeout(timeout);
    }
  },
};

export async function dispatchSupplierFulfillment(
  input: SupplierFulfillInput,
): Promise<SupplierFulfillResult> {
  return defaultAdapter.fulfill(input);
}
