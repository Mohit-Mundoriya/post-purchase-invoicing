// src/lib/invoice.ts
import { z } from "zod";

export const FeeLadder = z.array(
  z.object({
    threshold: z.number().nonnegative(), // amount threshold
    fee: z.number().nonnegative(), // absolute fee
  })
);

// Default ladder (ascending thresholds)
export const defaultFeeLadder = [
  { threshold: 0, fee: 20 },
  { threshold: 500, fee: 35 },
  { threshold: 1000, fee: 50 },
];

export type FeeTier = { threshold: number; fee: number };

// Pick fee from ladder based on subtotal
export function pickFee(amount: number, ladder: FeeTier[]) {
  let fee = ladder[0]?.fee ?? 0;
  for (const tier of ladder) {
    if (amount >= tier.threshold) fee = tier.fee;
  }
  return fee;
}

/** Round half away from zero to `decimals` places */
export function roundHalfAwayFromZero(value: number, decimals = 2) {
  const sign = value >= 0 ? 1 : -1;
  const factor = Math.pow(10, decimals);
  return (sign * Math.round(Math.abs(value) * factor + 1e-12)) / factor;
}

// Input validation schema
export const InvoiceInputSchema = z.object({
  orderId: z.number().int().positive(),
  subtotal: z.number().nonnegative(),
  taxRate: z.number().min(0).max(1), // e.g., 0.18 for 18%
  feeLadder: FeeLadder.optional(),
});

// Result type
export type InvoiceCalcResult = {
  subtotal: number;
  fee: number;
  tax: number;
  total: number;
  rounding: number; // numeric now
};

// Main calculation function
export function calculateInvoice(
  subtotal: number,
  taxRate: number,
  feeLadder: FeeTier[] = defaultFeeLadder
): InvoiceCalcResult {
  const fee = pickFee(subtotal, feeLadder);
  const rawTax = subtotal * taxRate;
  const roundedTax = roundHalfAwayFromZero(rawTax, 2);

  const rawTotal = subtotal + fee + roundedTax;
  const roundedTotal = roundHalfAwayFromZero(rawTotal, 2);

  // Numeric rounding difference
  const roundingDifference = roundHalfAwayFromZero(roundedTotal - rawTotal, 2);
  console.log;
  return {
    subtotal: roundHalfAwayFromZero(subtotal, 2),
    fee: roundHalfAwayFromZero(fee, 2),
    tax: roundedTax,
    total: roundedTotal,
    rounding: roundingDifference, // ✅ numeric
  };
}
