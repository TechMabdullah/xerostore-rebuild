import { NextResponse } from "next/server";
import { z } from "zod";
import { FALLBACK_CATALOG } from "@/lib/catalog-types";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const promptSchema = z.object({
  message: z.string().trim().min(2).max(500),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = await checkRateLimit(`assistant:${ip}`, 10, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { ok: false, error: "Too many assistant requests. Wait a minute." },
        { status: 429 },
      );
    }

    const body: unknown = await request.json();
    const parsed = promptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, error: "Invalid question." }, { status: 400 });
    }

    const catalogContext = FALLBACK_CATALOG.map(
      (p) =>
        `${p.title} (${p.category}): ${p.variants
          .map((v) => `${v.label} Rs ${v.pricePkr} (${v.warrantyDays}d warranty)`)
          .join(", ")}`,
    ).join("\n");

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        ok: true,
        reply:
          "XERO Assistant: We offer verified digital plans in AI Tools, Streaming, VPN, Software, Music, and Gaming with PKR (EasyPaisa/JazzCash/Bank) & Binance USDT checkout. For order-specific help, open a Support Ticket or message us on WhatsApp.",
      });
    }

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `You are XERO Assistant for zerokhann.com. Answer concisely using ONLY this catalog and policy context. Never invent prices, stock, or reveal credentials. If unsure, advise opening a Support Ticket or WhatsApp.\n\nCatalog:\n${catalogContext}\n\nCustomer question: ${parsed.data.message}`,
                },
              ],
            },
          ],
        }),
      },
    );

    if (!res.ok) {
      return NextResponse.json({
        ok: true,
        reply:
          "I'm temporarily busy—please browse /products or open a ticket in /account/tickets for immediate help.",
      });
    }

    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const reply =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Please check /products or contact support for assistance.";

    return NextResponse.json({ ok: true, reply });
  } catch {
    return NextResponse.json({ ok: false, error: "Assistant unavailable." }, { status: 500 });
  }
}
