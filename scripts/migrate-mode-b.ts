import "dotenv/config";
import fs from "fs";
import path from "path";
import { connectDB } from "../src/lib/db";
import { creditWallet, reconcileAllWallets } from "../src/lib/ledger";
import { User } from "../src/lib/models";

interface LegacyUserRow {
  oldUserId: string;
  email: string;
  name?: string;
  walletBalancePkr: number;
}

/**
 * Mode B Migration Script with --dry-run and balance reconciliation report.
 * Usage:
 *   npx tsx scripts/migrate-mode-b.ts --dry-run --input ./backup/users.json
 */
async function run() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const inputIdx = args.indexOf("--input");
  const inputPath =
    inputIdx >= 0 && args[inputIdx + 1]
      ? args[inputIdx + 1]
      : "./backup/users.json";

  const resolved = path.resolve(process.cwd(), inputPath);
  if (!fs.existsSync(resolved)) {
    console.log(
      `No legacy export found at ${resolved}. Pass --input <path> with JSON array of { oldUserId, email, name, walletBalancePkr }.`,
    );
    process.exit(0);
  }

  const rows = JSON.parse(fs.readFileSync(resolved, "utf8")) as LegacyUserRow[];
  const legacySum = rows.reduce((acc, r) => acc + Math.max(0, r.walletBalancePkr), 0);

  if (dryRun) {
    console.log(`[DRY RUN] Records: ${rows.length}`);
    console.log(`[DRY RUN] Total Legacy PKR Balance: Rs ${legacySum.toLocaleString()}`);
    process.exit(0);
  }

  await connectDB();
  let migratedSum = 0;

  for (const row of rows) {
    const user = await User.findOneAndUpdate(
      { email: row.email.toLowerCase() },
      {
        $setOnInsert: {
          clerkId: `migrated_${row.oldUserId}`,
          email: row.email.toLowerCase(),
          name: row.name || "Customer",
          role: "customer",
          walletBalancePkr: 0,
        },
      },
      { upsert: true, new: true },
    );

    if (user && row.walletBalancePkr > 0) {
      const res = await creditWallet({
        userId: user._id,
        amountPkr: row.walletBalancePkr,
        reason: "migration",
        referenceId: row.oldUserId,
        idempotencyKey: `mig:${row.oldUserId}`,
        note: "Mode B initial balance migration",
      });
      if (res.ok) migratedSum += row.walletBalancePkr;
    }
  }

  const reconciliation = await reconcileAllWallets();
  console.log("=== MIGRATION RECONCILIATION REPORT ===");
  console.log(`Legacy Sum:   Rs ${legacySum.toLocaleString()}`);
  console.log(`Migrated Sum: Rs ${migratedSum.toLocaleString()}`);
  console.log(`Mismatches:   ${reconciliation.mismatches.length}`);
  process.exit(reconciliation.mismatches.length === 0 ? 0 : 1);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
