import type Database from "better-sqlite3";

import { productMedia } from "@/data/media";
import { getDb } from "@/lib/commerce/db/connection";
import {
  createProduct,
  createVariant,
  getAdminProductById,
  updateProduct,
  updateVariant,
  type ProductInput,
  type VariantInput,
} from "@/lib/commerce/repositories/products";
import type { AdminProductRecord } from "@/lib/commerce/types";
import {
  flattenZodErrors,
  productInputSchema,
} from "@/lib/commerce/validation";

export type SaveProductResult =
  | { ok: true; product: AdminProductRecord }
  | { ok: false; error: string; fieldErrors: Record<string, string> };

function toVariantInput(variant: {
  sku: string;
  name: string;
  colour?: string | null;
  capacity?: string | null;
  modelNumber?: string | null;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  stockStatus: "in_stock" | "out_of_stock";
  stockQuantity: number;
  active: boolean;
}): VariantInput {
  return {
    sku: variant.sku.trim().toUpperCase(),
    name: variant.name.trim(),
    colour: variant.colour?.trim() || null,
    capacity: variant.capacity?.trim() || null,
    modelNumber: variant.modelNumber?.trim() || null,
    mrpPaise: variant.mrpPaise,
    sellingPricePaise: variant.sellingPricePaise,
    stockStatus: variant.stockStatus,
    stockQuantity: variant.stockQuantity,
    active: variant.active,
  };
}

export function saveProduct(
  rawPayload: unknown,
  productId?: number,
  db: Database.Database = getDb(),
): SaveProductResult {
  const parsed = productInputSchema.safeParse(rawPayload);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors: flattenZodErrors(parsed.error),
    };
  }
  const input = parsed.data;
  const fieldErrors: Record<string, string> = {};

  if (!(input.mediaKey in productMedia)) {
    fieldErrors.mediaKey = "Choose a valid media reference.";
  }
  if (productId !== undefined) {
    const existing = getAdminProductById(productId);
    if (!existing) {
      return { ok: false, error: "Product not found.", fieldErrors: {} };
    }
  }

  const slugConflict = db
    .prepare("SELECT id FROM products WHERE slug = ?")
    .get(input.slug) as { id: number } | undefined;
  if (slugConflict && slugConflict.id !== productId) {
    fieldErrors.slug = "Another product already uses this slug.";
  }

  const existingVariants = productId !== undefined
    ? (db
        .prepare("SELECT id, sku FROM variants WHERE product_id = ?")
        .all(productId) as { id: number; sku: string }[])
    : [];
  const existingVariantIds = new Set(existingVariants.map((row) => row.id));
  const existingIdBySku = new Map(
    existingVariants.map((row) => [row.sku.toUpperCase(), row.id]),
  );
  const seenSkus = new Set<string>();
  const seenVariantIds = new Set<number>();

  input.variants.forEach((variant, index) => {
    const sku = variant.sku.trim().toUpperCase();
    if (seenSkus.has(sku)) {
      fieldErrors[`variants.${index}.sku`] = "Duplicate SKU in this product.";
      return;
    }
    seenSkus.add(sku);
    const owner = db
      .prepare("SELECT id, product_id FROM variants WHERE sku = ?")
      .get(sku) as { id: number; product_id: number } | undefined;
    if (owner && owner.product_id !== productId) {
      fieldErrors[`variants.${index}.sku`] = "SKU is already used by another product.";
    }
    if (owner && !existingVariantIds.has(owner.id)) {
      fieldErrors[`variants.${index}.sku`] = "SKU is already in use.";
    }
    if (variant.id === undefined) {
      const matchedId = existingIdBySku.get(sku);
      if (matchedId !== undefined) {
        if (seenVariantIds.has(matchedId)) {
          fieldErrors[`variants.${index}.sku`] = "Duplicate SKU in this product.";
        } else {
          seenVariantIds.add(matchedId);
        }
      }
    }
    if (variant.id !== undefined) {
      if (!existingVariantIds.has(variant.id)) {
        fieldErrors[`variants.${index}.id`] = "Variant does not belong to this product.";
      } else if (seenVariantIds.has(variant.id)) {
        fieldErrors[`variants.${index}.id`] = "Duplicate variant entry.";
      } else {
        seenVariantIds.add(variant.id);
      }
      const ownerById = db
        .prepare("SELECT product_id FROM variants WHERE id = ?")
        .get(variant.id) as { product_id: number } | undefined;
      if (!ownerById || ownerById.product_id !== productId) {
        fieldErrors[`variants.${index}.id`] = "Variant does not belong to this product.";
      }
    }
  });

  if (Object.keys(fieldErrors).length > 0) {
    return {
      ok: false,
      error: "Please correct the highlighted fields.",
      fieldErrors,
    };
  }

  const productInput: ProductInput = {
    slug: input.slug,
    name: input.name,
    category: input.category,
    shortDescription: input.shortDescription,
    description: input.description,
    mediaKey: input.mediaKey,
    keywords: input.keywords,
    badge: input.badge?.trim() || null,
    status: input.status,
  };

  let savedId = productId ?? 0;
  const run = db.transaction(() => {
    if (productId === undefined) {
      savedId = createProduct(productInput, db);
    } else {
      updateProduct(productId, productInput, db);
    }

    // Remove variants that were deleted in the editor (existing orders keep snapshots).
    if (productId !== undefined) {
      for (const existingId of existingVariantIds) {
        if (!seenVariantIds.has(existingId)) {
          db.prepare("DELETE FROM variants WHERE id = ? AND product_id = ?").run(
            existingId,
            productId,
          );
        }
      }
    }

    for (const variant of input.variants) {
      const variantInput = toVariantInput(variant);
      const matchedId =
        variant.id ?? existingIdBySku.get(variantInput.sku.toUpperCase());
      if (matchedId !== undefined && productId !== undefined) {
        updateVariant(matchedId, variantInput, db);
      } else {
        createVariant(savedId, variantInput, db);
      }
    }
  });

  try {
    run();
  } catch (error) {
    const message =
      error instanceof Error && /UNIQUE constraint/i.test(error.message)
        ? "A product slug or SKU conflicts with an existing record."
        : "Could not save the product.";
    return { ok: false, error: message, fieldErrors: {} };
  }

  const saved = getAdminProductById(savedId);
  if (!saved) {
    return { ok: false, error: "Could not load saved product.", fieldErrors: {} };
  }
  return { ok: true, product: saved };
}
