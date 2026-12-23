import { z } from "zod";

export const createSaleValidation = z.object({
  customer: z.object({
    name: z.string().trim().min(1, "Customer name is required"),
    phone: z
      .string()
      .trim()
      .min(1, "Phone number is required")
      .regex(
        /^01\d{9}$/,
        "Phone number must start with 01 and contain exactly 11 digits",
      ),
    address: z.string().trim().optional(),
  }),
  warrantyConditions: z
    .array(z.string().trim().min(1).max(250))
    .max(20)
    .optional(),
  items: z
    .array(
      z.object({
        productId: z.string().min(1, "Product is required"),
        quantity: z.number().int().min(1, "Minimum quantity is 1"),
        warrantyMonths: z.number().min(0).optional(),
      }),
    )
    .min(1, "At least one product is required"),
  discount: z.number().min(0).optional(),
  paidAmount: z.number().min(0, "Paid amount cannot be negative"),

  // Cleaned up preprocess with explicit number type casting
  dueCommitmentMonths: z.preprocess((val) => {
    if (val === "" || val === undefined || val === null || Number.isNaN(val)) {
      return undefined;
    }
    return Number(val);
  }, z.number().min(0).optional()),
}) as z.ZodType<{
  customer: {
    name: string;
    phone: string;
    address?: string;
  };
  warrantyConditions?: string[];
  items: Array<{
    productId: string;
    quantity: number;
    warrantyMonths?: number;
  }>;
  discount?: number;
  paidAmount: number;
  dueCommitmentMonths?: number;
}>;

export const addSalePaymentValidation = z.object({
  amount: z.coerce.number().positive("Payment amount must be greater than 0"),
});