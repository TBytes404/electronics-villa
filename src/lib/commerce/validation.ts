import { z } from "zod";

import { PRODUCT_CATEGORY_IDS } from "@/data/categories";

const indianPincode = z
  .string()
  .trim()
  .regex(/^[1-9][0-9]{5}$/, "Enter a valid six-digit Indian pincode.");

export const pincodeRuleSchema = z.object({
  pincode: indianPincode,
  state: z.enum(["serviceable", "blocked", "manual"]),
  note: z.string().trim().max(300).optional().nullable(),
});

export const variantInputSchema = z.object({
  id: z.number().int().positive().optional(),
  sku: z
    .string()
    .trim()
    .min(2, "SKU is required.")
    .max(64)
    .regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/, "SKU may contain letters, numbers, dots, dashes and underscores."),
  name: z.string().trim().min(1, "Variant name is required.").max(120),
  colour: z.string().trim().max(80).optional().nullable(),
  capacity: z.string().trim().max(80).optional().nullable(),
  modelNumber: z.string().trim().max(80).optional().nullable(),
  mrpPaise: z.number().int().min(0).nullable(),
  sellingPricePaise: z.number().int().min(0).nullable(),
  stockStatus: z.enum(["in_stock", "out_of_stock"]),
  stockQuantity: z.number().int().min(0).max(1000000),
  active: z.boolean(),
});

export const productInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2, "Slug is required.")
    .max(100)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase letters, numbers and single dashes."),
  name: z.string().trim().min(1, "Product name is required.").max(160),
  category: z.enum(PRODUCT_CATEGORY_IDS as [string, ...string[]], {
    message: "Choose a valid category.",
  }),
  shortDescription: z.string().trim().max(300).default(""),
  description: z.string().trim().max(4000).default(""),
  mediaKey: z.string().trim().min(1, "Media reference is required.").max(120),
  keywords: z.array(z.string().trim().max(60)).max(30).default([]),
  badge: z.string().trim().max(40).optional().nullable(),
  status: z.enum(["draft", "published", "archived"]),
  variants: z.array(variantInputSchema).min(1, "Add at least one variant."),
});

export type ProductInputPayload = z.infer<typeof productInputSchema>;
export type PincodeRulePayload = z.infer<typeof pincodeRuleSchema>;

export function flattenZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!fieldErrors[key]) fieldErrors[key] = issue.message;
  }
  return fieldErrors;
}
