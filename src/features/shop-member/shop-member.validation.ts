import { z } from "zod";

export const addShopMemberSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
  designation: z.string().trim().max(80).optional().or(z.literal("")),
  salary: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z.number().min(0, "Salary cannot be negative").optional(),
  ),
  joiningDate: z.string().optional().or(z.literal("")),
  activateImmediately: z.boolean().default(true),
});

export const updateShopMemberSchema = z.object({
  role: z.enum(["ADMIN", "MEMBER"]).optional(),
  status: z
    .enum(["ACTIVE", "PENDING_INVITE", "PENDING_REQUEST", "SUSPENDED"])
    .optional(),
  designation: z.string().trim().max(80).optional().or(z.literal("")),
  salary: z.preprocess(
    (val) => (val === "" || val === undefined || val === null ? undefined : Number(val)),
    z.number().min(0, "Salary cannot be negative").optional(),
  ),
  joiningDate: z.string().optional().or(z.literal("")),
});

export const joinShopRequestSchema = z.object({
  joinCode: z
    .string()
    .trim()
    .toUpperCase()
    .min(4, "Valid join code is required")
    .max(20, "Join code cannot exceed 20 characters"),
});

export type AddShopMemberInput = z.input<typeof addShopMemberSchema>;
export type AddShopMemberFormData = z.output<typeof addShopMemberSchema>;
export type UpdateShopMemberInput = z.input<typeof updateShopMemberSchema>;
export type UpdateShopMemberFormData = z.output<typeof updateShopMemberSchema>;