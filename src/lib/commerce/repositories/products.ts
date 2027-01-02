import type Database from "better-sqlite3";

import type { ProductCategoryId } from "@/data/categories";
import type { ProductMediaKey } from "@/data/media";
import { getDb } from "@/lib/commerce/db/connection";
import {
  isVariantPurchasable,
  type AdminProductRecord,
  type AdminVariantRecord,
  type ProductStatus,
  type StockStatus,
  type StoreProduct,
  type StoreVariant,
  variantPriceLabel,
} from "@/lib/commerce/types";

interface ProductRow {
  id: number;
  slug: string;
  name: string;
  category: string;
  short_description: string;
  description: string;
  media_key: string;
  badge: string | null;
  keywords: string;
  status: ProductStatus;
  created_at: string;
  updated_at: string;
}

interface VariantRow {
  id: number;
  product_id: number;
  sku: string;
  name: string;
  colour: string | null;
  capacity: string | null;
  model_number: string | null;
  mrp_paise: number | null;
  selling_price_paise: number | null;
  stock_status: StockStatus;
  stock_quantity: number;
  active: number;
  position: number;
}

function parseKeywords(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function toAdminVariant(row: VariantRow): AdminVariantRecord {
  return {
    id: row.id,
    productId: row.product_id,
    sku: row.sku,
    name: row.name,
    colour: row.colour,
    capacity: row.capacity,
    modelNumber: row.model_number,
    mrpPaise: row.mrp_paise,
    sellingPricePaise: row.selling_price_paise,
    stockStatus: row.stock_status,
    stockQuantity: row.stock_quantity,
    active: row.active === 1,
    position: row.position,
  };
}

function toStoreVariant(row: VariantRow): StoreVariant {
  const purchasable = isVariantPurchasable({
    active: row.active === 1,
    stockStatus: row.stock_status,
    sellingPricePaise: row.selling_price_paise,
  });
  return {
    id: row.id,
    sku: row.sku,
    name: row.name,
    colour: row.colour,
    capacity: row.capacity,
    modelNumber: row.model_number,
    mrpPaise: row.mrp_paise,
    sellingPricePaise: row.selling_price_paise,
    stockStatus: row.stock_status,
    stockQuantity: row.stock_quantity,
    active: row.active === 1,
    purchasable,
    priceLabel: variantPriceLabel(row.selling_price_paise),
  };
}

function toAdminProduct(
  row: ProductRow,
  variants: readonly VariantRow[],
): AdminProductRecord {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as ProductCategoryId,
    shortDescription: row.short_description,
    description: row.description,
    mediaKey: row.media_key as ProductMediaKey,
    keywords: parseKeywords(row.keywords),
    badge: row.badge,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    variants: variants.map(toAdminVariant),
  };
}

export function listPublishedProducts(): StoreProduct[] {
  const db = getDb();
  const productRows = db
    .prepare("SELECT * FROM products WHERE status = 'published' ORDER BY id ASC")
    .all() as ProductRow[];
  const variantRows = db
    .prepare(
      "SELECT * FROM variants WHERE active = 1 ORDER BY product_id ASC, position ASC, id ASC",
    )
    .all() as VariantRow[];

  const byProduct = new Map<number, VariantRow[]>();
  for (const variant of variantRows) {
    const list = byProduct.get(variant.product_id) ?? [];
    list.push(variant);
    byProduct.set(variant.product_id, list);
  }

  return productRows.map((product) => ({
    slug: product.slug,
    name: product.name,
    categoryId: product.category as ProductCategoryId,
    shortDescription: product.short_description,
    description: product.description,
    mediaKey: product.media_key as ProductMediaKey,
    keywords: parseKeywords(product.keywords),
    ...(product.badge ? { badge: product.badge } : {}),
    variants: (byProduct.get(product.id) ?? []).map(toStoreVariant),
  }));
}

export function listAdminProducts(): AdminProductRecord[] {
  const db = getDb();
  const productRows = db
    .prepare("SELECT * FROM products ORDER BY updated_at DESC, id DESC")
    .all() as ProductRow[];
  const variantRows = db
    .prepare("SELECT * FROM variants ORDER BY product_id ASC, position ASC, id ASC")
    .all() as VariantRow[];
  const byProduct = new Map<number, VariantRow[]>();
  for (const variant of variantRows) {
    const list = byProduct.get(variant.product_id) ?? [];
    list.push(variant);
    byProduct.set(variant.product_id, list);
  }
  return productRows.map((product) =>
    toAdminProduct(product, byProduct.get(product.id) ?? []),
  );
}

export function getAdminProductById(id: number): AdminProductRecord | null {
  const db = getDb();
  const product = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(id) as ProductRow | undefined;
  if (!product) return null;
  const variants = db
    .prepare("SELECT * FROM variants WHERE product_id = ? ORDER BY position ASC, id ASC")
    .all(id) as VariantRow[];
  return toAdminProduct(product, variants);
}

export function getAdminProductBySlug(slug: string): AdminProductRecord | null {
  const db = getDb();
  const product = db
    .prepare("SELECT * FROM products WHERE slug = ?")
    .get(slug) as ProductRow | undefined;
  if (!product) return null;
  const variants = db
    .prepare("SELECT * FROM variants WHERE product_id = ? ORDER BY position ASC, id ASC")
    .all(product.id) as VariantRow[];
  return toAdminProduct(product, variants);
}

export interface ProductInput {
  slug: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  mediaKey: string;
  keywords: string[];
  badge: string | null;
  status: ProductStatus;
}

export function createProduct(
  input: ProductInput,
  db: Database.Database = getDb(),
): number {
  const info = db
    .prepare(
      `INSERT INTO products
         (slug, name, category, short_description, description, media_key, badge, keywords, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      input.slug,
      input.name,
      input.category,
      input.shortDescription,
      input.description,
      input.mediaKey,
      input.badge,
      JSON.stringify(input.keywords),
      input.status,
    );
  return Number(info.lastInsertRowid);
}

export function updateProduct(
  id: number,
  input: ProductInput,
  db: Database.Database = getDb(),
): void {
  db.prepare(
    `UPDATE products
        SET slug = ?, name = ?, category = ?, short_description = ?, description = ?,
            media_key = ?, badge = ?, keywords = ?, status = ?,
            updated_at = datetime('now')
      WHERE id = ?`,
  ).run(
    input.slug,
    input.name,
    input.category,
    input.shortDescription,
    input.description,
    input.mediaKey,
    input.badge,
    JSON.stringify(input.keywords),
    input.status,
    id,
  );
}

export interface VariantInput {
  sku: string;
  name: string;
  colour: string | null;
  capacity: string | null;
  modelNumber: string | null;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  stockStatus: StockStatus;
  stockQuantity: number;
  active: boolean;
}

export function createVariant(
  productId: number,
  input: VariantInput,
  db: Database.Database = getDb(),
): number {
  const next = db
    .prepare(
      "SELECT COALESCE(MAX(position), -1) + 1 AS position FROM variants WHERE product_id = ?",
    )
    .get(productId) as { position: number };
  const info = db
    .prepare(
      `INSERT INTO variants
         (product_id, sku, name, colour, capacity, model_number, mrp_paise,
          selling_price_paise, stock_status, stock_quantity, active, position)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      productId,
      input.sku,
      input.name,
      input.colour,
      input.capacity,
      input.modelNumber,
      input.mrpPaise,
      input.sellingPricePaise,
      input.stockStatus,
      input.stockQuantity,
      input.active ? 1 : 0,
      next.position,
    );
  return Number(info.lastInsertRowid);
}

export function updateVariant(
  id: number,
  input: VariantInput,
  db: Database.Database = getDb(),
): void {
  db.prepare(
    `UPDATE variants
        SET sku = ?, name = ?, colour = ?, capacity = ?, model_number = ?,
            mrp_paise = ?, selling_price_paise = ?, stock_status = ?,
            stock_quantity = ?, active = ?, updated_at = datetime('now')
      WHERE id = ?`,
  ).run(
    input.sku,
    input.name,
    input.colour,
    input.capacity,
    input.modelNumber,
    input.mrpPaise,
    input.sellingPricePaise,
    input.stockStatus,
    input.stockQuantity,
    input.active ? 1 : 0,
    id,
  );
}

export interface VariantPricingRow {
  id: number;
  productId: number;
  sku: string;
  variantName: string;
  colour: string | null;
  capacity: string | null;
  modelNumber: string | null;
  sellingPricePaise: number | null;
  stockStatus: StockStatus;
  active: boolean;
  productSlug: string;
  productName: string;
  productStatus: ProductStatus;
}

export function getVariantForPricing(
  variantId: number,
  db: Database.Database = getDb(),
): VariantPricingRow | null {
  const row = db
    .prepare(
      `SELECT v.id, v.product_id, v.sku, v.name AS variant_name, v.colour,
              v.capacity, v.model_number, v.selling_price_paise, v.stock_status,
              v.active, p.slug AS product_slug, p.name AS product_name, p.status AS product_status
         FROM variants v
         JOIN products p ON p.id = v.product_id
        WHERE v.id = ?`,
    )
    .get(variantId) as
    | {
        id: number;
        product_id: number;
        sku: string;
        variant_name: string;
        colour: string | null;
        capacity: string | null;
        model_number: string | null;
        selling_price_paise: number | null;
        stock_status: StockStatus;
        active: number;
        product_slug: string;
        product_name: string;
        product_status: ProductStatus;
      }
    | undefined;
  if (!row) return null;
  return {
    id: row.id,
    productId: row.product_id,
    sku: row.sku,
    variantName: row.variant_name,
    colour: row.colour,
    capacity: row.capacity,
    modelNumber: row.model_number,
    sellingPricePaise: row.selling_price_paise,
    stockStatus: row.stock_status,
    active: row.active === 1,
    productSlug: row.product_slug,
    productName: row.product_name,
    productStatus: row.product_status,
  };
}

export function isVariantAvailableForPurchase(row: VariantPricingRow): boolean {
  return (
    row.productStatus === "published" &&
    row.active &&
    row.stockStatus === "in_stock" &&
    row.sellingPricePaise !== null &&
    row.sellingPricePaise > 0
  );
}
