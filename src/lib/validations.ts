import { z } from "zod";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be under 80 characters."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120, "Email is too long."),
  service: z
    .string()
    .trim()
    .min(1, "Please select a service or product inquiry.")
    .max(100),
  budget: z.string().trim().max(60),
  message: z
    .string()
    .trim()
    .min(10, "Message must be at least 10 characters.")
    .max(2000, "Message must be under 2000 characters."),
  website: z.string().max(0, "Bot detected."),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

export const newsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120, "Email is too long."),
  preferences: z.array(z.string()).optional(),
  website: z.string().max(0, "Bot detected."),
});

export type NewsletterFormValues = z.infer<typeof newsletterSchema>;

export const checkoutCreateSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        variantId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
        activationDetails: z.string().trim().max(200).optional(),
      }),
    )
    .min(1, "Cart cannot be empty."),
  currency: z.enum(["PKR", "CRYPTO", "WALLET"]),
  paymentMethod: z
    .enum(["jazzcash", "easypaisa", "bank", "crypto_usdt", "wallet"])
    .default("jazzcash"),
  couponCode: z.string().trim().max(40).optional(),
  useWalletBalance: z.boolean().optional(),
});

export const proofSubmissionSchema = z.object({
  txId: z
    .string()
    .trim()
    .min(4, "Transaction ID is required.")
    .max(120, "Transaction ID is too long."),
});

export const walletTopupSchema = z.object({
  amountPkr: z.coerce
    .number()
    .int()
    .min(100, "Minimum top-up is PKR 100.")
    .max(500000, "Maximum single top-up is PKR 500,000."),
  currency: z.enum(["PKR", "CRYPTO"]).default("PKR"),
  method: z.enum(["jazzcash", "easypaisa", "bank", "crypto_usdt"]),
  txId: z.string().trim().min(4, "Transaction ID is required.").max(120),
});

export const ticketCreateSchema = z.object({
  subject: z.string().trim().min(4).max(160),
  orderId: z.string().trim().optional(),
  message: z.string().trim().min(10).max(4000),
});

export const ticketReplySchema = z.object({
  message: z.string().trim().min(2).max(4000),
  isInternalNote: z.boolean().optional(),
});

export const serviceRequestSchema = z.object({
  serviceSlug: z.string().trim().min(1).max(80),
  serviceTitle: z.string().trim().min(2).max(120),
  budget: z.string().trim().max(80),
  brief: z.string().trim().min(20).max(4000),
});

export const adminReviewPaymentSchema = z.object({
  action: z.enum(["approve", "reject"]),
  rejectionReason: z.string().trim().max(500).optional(),
});
