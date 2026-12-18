// import { z } from "zod";

// // Basic phone regex (allows optional '+' and 10 to 14 digits)
// const phoneRegex = /^\+?[0-9]{10,14}$/;

// export const shopFormSchema = z.object({
//   name: z.string().min(2, "Shop name must be at least 2 characters").max(100),
//   logo: z.string().optional(),

//   phone: z
//     .string()
//     .min(1, "Phone number is required")
//     .regex(
//       /^01\d{9}$/,
//       "Phone number must start with 01 and contain exactly 11 digits",
//     ),

//   alternativePhone: z
//     .string()
//     .optional()
//     .refine((val) => !val || phoneRegex.test(val), {
//       message: "Please enter a valid alternative phone number",
//     }),

//   // Strict email validation (enforces '@' and proper domain structure)
//   email: z
//     .string()
//     .optional()
//     .refine((val) => !val || z.string().email().safeParse(val).success, {
//       message: "Please enter a valid email address containing '@'",
//     }),

//   address: z.string().max(300).optional(),
//   city: z.string().max(100).optional(),
//   website: z.string().optional(),
//   receiptFooter: z.string().max(200).optional(),
// });

// export type IShopFormValues = z.infer<typeof shopFormSchema>;

import { z } from "zod";
import type { JoinShopFormData, ShopFormData } from "./shop.type";

export const createShopSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Shop name must be at least 2 characters")
    .max(80, "Shop name cannot exceed 80 characters"),
  phone: z
    .string()
    .trim()
    .max(25, "Phone number is too long")
    .optional(),
  alternativePhone: z
    .string()
    .trim()
    .max(25, "Alternative phone is too long")
    .optional(),
  email: z
    .union([z.string().trim().email("Enter a valid email address"), z.literal("")])
    .optional(),
  address: z.string().trim().max(200, "Address is too long").optional(),
  city: z.string().trim().max(60, "City name is too long").optional(),
  website: z
    .union([z.string().trim().url("Enter a valid URL (https://...)"), z.literal("")])
    .optional(),
  receiptFooter: z
    .string()
    .trim()
    .max(200, "Receipt footer cannot exceed 200 characters")
    .optional(),
}) as z.ZodType<ShopFormData>;

export const joinShopSchema = z.object({
  joinCode: z
    .string()
    .trim()
    .min(4, "Join code must be at least 4 characters")
    .max(20, "Join code cannot exceed 20 characters")
    .transform((val) => val.toUpperCase()),
}) as z.ZodType<JoinShopFormData>;