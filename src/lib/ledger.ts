import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { User, Wallet, WalletLedger } from "@/lib/models";

export type LedgerReason =
  | "deposit"
  | "purchase"
  | "refund"
  | "referral"
  | "adjustment"
  | "migration";

export interface LedgerMutationResult {
  ok: boolean;
  duplicate?: boolean;
  balanceAfterPkr?: number;
  error?: string;
}

/**
 * Ensures a Wallet document exists for a user.
 */
export async function ensureWallet(userId: mongoose.Types.ObjectId) {
  await connectDB();
  return Wallet.findOneAndUpdate(
    { userId },
    { $setOnInsert: { userId, balancePkr: 0, currency: "PKR" } },
    { upsert: true, new: true },
  );
}

/**
 * Credits a user's wallet inside a MongoDB transaction with strict idempotency.
 */
export async function creditWallet(params: {
  userId: mongoose.Types.ObjectId;
  amountPkr: number;
  reason: LedgerReason;
  referenceId: string;
  idempotencyKey: string;
  note?: string;
}): Promise<LedgerMutationResult> {
  if (params.amountPkr <= 0) {
    return { ok: false, error: "Credit amount must be positive." };
  }

  await connectDB();
  const existing = await WalletLedger.findOne({
    idempotencyKey: params.idempotencyKey,
  }).lean();
  if (existing) {
    return {
      ok: true,
      duplicate: true,
      balanceAfterPkr: existing.balanceAfterPkr,
    };
  }

  const session = await mongoose.startSession();
  try {
    let balanceAfterPkr = 0;

    await session.withTransaction(async () => {
      const wallet = await Wallet.findOneAndUpdate(
        { userId: params.userId },
        {
          $setOnInsert: { userId: params.userId, currency: "PKR" },
          $inc: { balancePkr: params.amountPkr },
        },
        { upsert: true, new: true, session },
      );

      balanceAfterPkr = wallet.balancePkr;

      await WalletLedger.create(
        [
          {
            walletId: wallet._id,
            userId: params.userId,
            amountPkr: params.amountPkr,
            direction: "credit",
            reason: params.reason,
            referenceId: params.referenceId,
            idempotencyKey: params.idempotencyKey,
            balanceAfterPkr,
            note: params.note || "",
          },
        ],
        { session },
      );

      await User.updateOne(
        { _id: params.userId },
        { $set: { walletBalancePkr: balanceAfterPkr } },
        { session },
      );
    });

    return { ok: true, balanceAfterPkr };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Wallet credit failed.";
    return { ok: false, error: msg };
  } finally {
    await session.endSession();
  }
}

/**
 * Debits a user's wallet inside a MongoDB transaction with non-negative enforcement
 * and idempotency protection.
 */
export async function debitWallet(params: {
  userId: mongoose.Types.ObjectId;
  amountPkr: number;
  reason: LedgerReason;
  referenceId: string;
  idempotencyKey: string;
  note?: string;
}): Promise<LedgerMutationResult> {
  if (params.amountPkr <= 0) {
    return { ok: false, error: "Debit amount must be positive." };
  }

  await connectDB();
  const existing = await WalletLedger.findOne({
    idempotencyKey: params.idempotencyKey,
  }).lean();
  if (existing) {
    return {
      ok: true,
      duplicate: true,
      balanceAfterPkr: existing.balanceAfterPkr,
    };
  }

  const session = await mongoose.startSession();
  try {
    let balanceAfterPkr = 0;
    let insufficient = false;

    await session.withTransaction(async () => {
      const wallet = await Wallet.findOneAndUpdate(
        { userId: params.userId, balancePkr: { $gte: params.amountPkr } },
        { $inc: { balancePkr: -params.amountPkr } },
        { new: true, session },
      );

      if (!wallet) {
        insufficient = true;
        return;
      }

      balanceAfterPkr = wallet.balancePkr;

      await WalletLedger.create(
        [
          {
            walletId: wallet._id,
            userId: params.userId,
            amountPkr: params.amountPkr,
            direction: "debit",
            reason: params.reason,
            referenceId: params.referenceId,
            idempotencyKey: params.idempotencyKey,
            balanceAfterPkr,
            note: params.note || "",
          },
        ],
        { session },
      );

      await User.updateOne(
        { _id: params.userId },
        { $set: { walletBalancePkr: balanceAfterPkr } },
        { session },
      );
    });

    if (insufficient) {
      return { ok: false, error: "Insufficient wallet balance." };
    }

    return { ok: true, balanceAfterPkr };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Wallet debit failed.";
    return { ok: false, error: msg };
  } finally {
    await session.endSession();
  }
}

/**
 * Reconciles every Wallet's stored balancePkr against the sum of its append-only WalletLedger.
 */
export async function reconcileAllWallets(): Promise<{
  checked: number;
  mismatches: Array<{
    userId: string;
    walletBalance: number;
    ledgerBalance: number;
  }>;
}> {
  await connectDB();
  const wallets = await Wallet.find().lean();
  const mismatches: Array<{
    userId: string;
    walletBalance: number;
    ledgerBalance: number;
  }> = [];

  for (const w of wallets) {
    const agg = await WalletLedger.aggregate<{ total: number }>([
      { $match: { walletId: w._id } },
      {
        $group: {
          _id: null,
          total: {
            $sum: {
              $cond: [
                { $eq: ["$direction", "credit"] },
                "$amountPkr",
                { $multiply: ["$amountPkr", -1] },
              ],
            },
          },
        },
      },
    ]);

    const ledgerBalance = agg[0]?.total ?? 0;
    if (ledgerBalance !== w.balancePkr) {
      mismatches.push({
        userId: w.userId.toString(),
        walletBalance: w.balancePkr,
        ledgerBalance,
      });
    }
  }

  return { checked: wallets.length, mismatches };
}
