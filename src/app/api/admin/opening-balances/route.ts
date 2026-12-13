import { NextResponse } from "next/server";
import { requireAdmin, writeAuditLog } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { creditWallet } from "@/lib/ledger";
import { User } from "@/lib/models";

interface OpeningBalanceRow {
  email: string;
  amountPkr: number;
  legacyId?: string;
}

export async function POST(request: Request) {
  try {
    const admin = await requireAdmin();
    const { rows, dryRun } = (await request.json()) as {
      rows?: OpeningBalanceRow[];
      dryRun?: boolean;
    };

    if (!Array.isArray(rows) || rows.length === 0) {
      return NextResponse.json({ ok: false, error: "Provide at least one row." }, { status: 400 });
    }

    const cleanRows = rows
      .map((r) => ({
        email: String(r.email || "").trim().toLowerCase(),
        amountPkr: Math.round(Number(r.amountPkr) || 0),
        legacyId: String(r.legacyId || r.email || "").trim().toLowerCase(),
      }))
      .filter((r) => r.email.includes("@") && r.amountPkr > 0);

    if (dryRun) {
      const totalPkr = cleanRows.reduce((s, r) => s + r.amountPkr, 0);
      return NextResponse.json({
        ok: true,
        dryRun: true,
        validRows: cleanRows.length,
        totalPkr,
        preview: cleanRows.slice(0, 20),
      });
    }

    await connectDB();
    let creditedCount = 0;
    let duplicateCount = 0;

    for (const row of cleanRows) {
      const user = await User.findOneAndUpdate(
        { email: row.email },
        {
          $setOnInsert: {
            clerkId: `ob_${row.legacyId}`,
            email: row.email,
            name: "Customer",
            role: "customer",
            walletBalancePkr: 0,
          },
        },
        { upsert: true, new: true },
      );

      if (!user) continue;

      const res = await creditWallet({
        userId: user._id,
        amountPkr: row.amountPkr,
        reason: "opening_balance" as never,
        referenceId: row.legacyId,
        idempotencyKey: `opening_balance:${row.email}`,
        note: "Admin opening balance CSV import",
      });

      if (res.duplicate) duplicateCount += 1;
      else if (res.ok) creditedCount += 1;
    }

    await writeAuditLog({
      actor: admin,
      action: "wallet.opening_balance_import",
      targetType: "WalletLedger",
      metadata: { creditedCount, duplicateCount },
    });

    return NextResponse.json({
      ok: true,
      creditedCount,
      duplicateCount,
    });
  } catch (err) {
    if (err instanceof Error && (err.message === "UNAUTHORIZED" || err.message === "FORBIDDEN")) {
      return NextResponse.json({ ok: false, error: "Admin required." }, { status: 403 });
    }
    return NextResponse.json({ ok: false, error: "Opening balance import failed." }, { status: 500 });
  }
}
