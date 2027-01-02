import type Database from "better-sqlite3";

import { products as staticProducts } from "@/data/products";

export interface SeedProduct {
  slug: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  mediaKey: string;
  keywords: readonly string[];
  badge?: string;
  variants?: readonly string[];
}

function variantSku(slug: string, label: string | undefined): string {
  const base = slug.toUpperCase().replace(/[^A-Z0-9]+/g, "-");
  const suffix = label
    ? label.toUpperCase().replace(/[^A-Z0-9]+/g, "-")
    : "STANDARD";
  return `EV-${base}-${suffix}`;
}

/**
 * Idempotent seed: inserts published products with unpriced, unavailable
 * variant rows. Existing rows (by slug / SKU) are left untouched so admin
 * edits survive re-runs.
 */
export function seedCatalogue(
  db: Database.Database,
  seedProducts: readonly SeedProduct[] = staticProducts,
): { productsInserted: number; variantsInserted: number } {
  const findProduct = db.prepare("SELECT id FROM products WHERE slug = ?");
  const insertProduct = db.prepare(
    `INSERT INTO products
       (slug, name, category, short_description, description, media_key, badge, keywords, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published')`,
  );
  const insertVariant = db.prepare(
    `INSERT OR IGNORE INTO variants
       (product_id, sku, name, stock_status, stock_quantity, active, position, selling_price_paise)
     VALUES (?, ?, ?, 'out_of_stock', 0, 1, ?, NULL)`,
  );

  let productsInserted = 0;
  let variantsInserted = 0;

  const run = db.transaction(() => {
    for (const product of seedProducts) {
      const existing = findProduct.get(product.slug) as
        | { id: number }
        | undefined;
      let productId: number;
      if (existing) {
        productId = existing.id;
      } else {
        const info = insertProduct.run(
          product.slug,
          product.name,
          product.categoryId,
          product.shortDescription,
          product.description,
          product.mediaKey,
          product.badge ?? null,
          JSON.stringify(product.keywords ?? []),
        );
        productId = Number(info.lastInsertRowid);
        productsInserted += 1;
      }

      const labels: (string | undefined)[] =
        product.variants && product.variants.length > 0
          ? [...product.variants]
          : [undefined];

      labels.forEach((label, index) => {
        const sku = variantSku(product.slug, label);
        const info = insertVariant.run(
          productId,
          sku,
          label ?? "Standard",
          index,
        );
        if (info.changes > 0) variantsInserted += 1;
      });
    }
  });
  run();

  return { productsInserted, variantsInserted };
}
