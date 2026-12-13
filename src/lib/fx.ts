import { connectDB } from "@/lib/db";
import { FxRate } from "@/lib/models";

const DEFAULT_PKR_PER_USD = 278;

export async function getPkrUsdRate(): Promise<number> {
  if (!process.env.MONGODB_URI) return DEFAULT_PKR_PER_USD;
  try {
    await connectDB();
    const doc = await FxRate.findOne({ pair: "PKR_USD" }).lean();
    return doc?.rate && doc.rate > 0 ? doc.rate : DEFAULT_PKR_PER_USD;
  } catch {
    return DEFAULT_PKR_PER_USD;
  }
}

export function pkrToUsd(amountPkr: number, rate: number): number {
  if (rate <= 0) return 0;
  return Number((amountPkr / rate).toFixed(2));
}
