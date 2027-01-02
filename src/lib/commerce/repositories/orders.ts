import { randomInt } from "node:crypto";
import type Database from "better-sqlite3";

import { getDb } from "@/lib/commerce/db/connection";
import { lookupPincode } from "@/lib/commerce/pincode";
import {
  getVariantForPricing,
  isVariantAvailableForPurchase,
  type VariantPricingRow,
} from "@/lib/commerce/repositories/products";
import {
  MAX_CART_QUANTITY,
  type OrderDetail,
  type OrderItemRecord,
  type OrderStatus,
  type OrderSummary,
} from "@/lib/commerce/types";

export interface CheckoutItemInput {
  variantId: number;
  quantity: number;
  expectedUnitPricePaise?: number | null;
}

export interface CheckoutCustomerInput {
  name: string;
  mobile: string;
  email?: string | null;
  address: string;
  pincode: string;
  note?: string | null;
}

export interface PricedLine {
  variantId: number;
  productSlug: string;
  productName: string;
  variantName: string;
  sku: string;
  unitPricePaise: number;
  quantity: number;
  lineTotalPaise: number;
}

export type CartPricingResult =
  | { ok: true; lines: PricedLine[]; subtotalPaise: number; drift: boolean; driftVariantIds: number[] }
  | { ok: false; error: string; issues: { variantId: number; message: string }[] };

export function priceCartLines(
  items: readonly CheckoutItemInput[],
  db: Database.Database = getDb(),
): CartPricingResult {
  const issues: { variantId: number; message: string }[] = [];
  const lines: PricedLine[] = [];
  const driftVariantIds: number[] = [];

  if (items.length === 0) {
    return { ok: false, error: "Your cart is empty.", issues: [] };
  }
  if (items.length > 50) {
    return { ok: false, error: "Too many cart lines.", issues: [] };
  }

  for (const item of items) {
    if (
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_CART_QUANTITY
    ) {
      issues.push({
        variantId: item.variantId,
        message: `Quantity must be between 1 and ${MAX_CART_QUANTITY}.`,
      });
      continue;
    }
    const variant = getVariantForPricing(item.variantId, db);
    if (!variant || !isVariantAvailableForPurchase(variant)) {
      issues.push({
        variantId: item.variantId,
        message: "This variant is no longer available for ordering.",
      });
      continue;
    }
    const unitPricePaise = variant.sellingPricePaise as number;
    if (
      item.expectedUnitPricePaise !== undefined &&
      item.expectedUnitPricePaise !== null &&
      item.expectedUnitPricePaise !== unitPricePaise
    ) {
      driftVariantIds.push(variant.id);
    }
    lines.push({
      variantId: variant.id,
      productSlug: variant.productSlug,
      productName: variant.productName,
      variantName: variant.variantName,
      sku: variant.sku,
      unitPricePaise,
      quantity: item.quantity,
      lineTotalPaise: unitPricePaise * item.quantity,
    });
  }

  if (issues.length > 0) {
    return {
      ok: false,
      error: "Some cart items need attention before checkout.",
      issues,
    };
  }

  const subtotalPaise = lines.reduce((sum, line) => sum + line.lineTotalPaise, 0);
  return {
    ok: true,
    lines,
    subtotalPaise,
    drift: driftVariantIds.length > 0,
    driftVariantIds,
  };
}

export type CreateOrderResult =
  | { ok: true; order: OrderDetail }
  | {
      ok: false;
      code:
        | "validation"
        | "pincode"
        | "unavailable"
        | "price_changed"
        | "server";
      error: string;
      guidance?: string;
      fieldErrors?: Record<string, string>;
      lines?: PricedLine[];
      subtotalPaise?: number;
    };

function generateReference(now: Date): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[randomInt(alphabet.length)];
  }
  return `EV-${y}${m}${d}-${suffix}`;
}

interface OrderRow {
  id: number;
  reference: string;
  status: OrderStatus;
  payment_status: "unpaid";
  customer_name: string;
  customer_mobile: string;
  customer_email: string | null;
  delivery_address: string;
  pincode: string;
  note: string | null;
  consent_at: string;
  subtotal_paise: number;
  total_paise: number;
  created_at: string;
}

interface OrderSummaryRow {
  reference: string;
  created_at: string;
  customer_name: string;
  customer_mobile: string;
  pincode: string;
  item_count: number;
  total_paise: number;
  status: OrderStatus;
  payment_status: "unpaid";
}

function toSummary(row: OrderSummaryRow): OrderSummary {
  return {
    reference: row.reference,
    createdAt: row.created_at,
    customerName: row.customer_name,
    customerMobile: row.customer_mobile,
    pincode: row.pincode,
    itemCount: row.item_count,
    totalPaise: row.total_paise,
    status: row.status,
    paymentStatus: "unpaid",
  };
}

export function listOrders(
  filters: { status?: OrderStatus | null; query?: string | null } = {},
  db: Database.Database = getDb(),
): OrderSummary[] {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (filters.status) {
    where.push("o.status = ?");
    params.push(filters.status);
  }
  const query = filters.query?.trim();
  if (query) {
    where.push("(o.reference LIKE ? OR o.customer_mobile LIKE ?)");
    params.push(`%${query}%`, `%${query}%`);
  }
  const sql = `
    SELECT o.reference, o.created_at, o.customer_name, o.customer_mobile, o.pincode,
           o.total_paise, o.status, o.payment_status,
           COALESCE((SELECT SUM(oi.quantity) FROM order_items oi WHERE oi.order_id = o.id), 0) AS item_count
      FROM orders o
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
     ORDER BY o.id DESC
     LIMIT 200
  `;
  const rows = db.prepare(sql).all(...params) as OrderSummaryRow[];
  return rows.map(toSummary);
}

export function getOrderDetail(
  reference: string,
  db: Database.Database = getDb(),
): OrderDetail | null {
  const row = db
    .prepare("SELECT * FROM orders WHERE reference = ?")
    .get(reference) as OrderRow | undefined;
  if (!row) return null;
  const itemRows = db
    .prepare("SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC")
    .all(row.id) as {
    id: number;
    product_id: number | null;
    variant_id: number | null;
    product_name: string;
    product_slug: string;
    variant_name: string;
    sku: string;
    unit_price_paise: number;
    quantity: number;
    line_total_paise: number;
  }[];
  const items: OrderItemRecord[] = itemRows.map((item) => ({
    id: item.id,
    productId: item.product_id,
    variantId: item.variant_id,
    productName: item.product_name,
    productSlug: item.product_slug,
    variantName: item.variant_name,
    sku: item.sku,
    unitPricePaise: item.unit_price_paise,
    quantity: item.quantity,
    lineTotalPaise: item.line_total_paise,
  }));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  return {
    reference: row.reference,
    createdAt: row.created_at,
    customerName: row.customer_name,
    customerMobile: row.customer_mobile,
    pincode: row.pincode,
    itemCount,
    totalPaise: row.total_paise,
    status: row.status,
    paymentStatus: "unpaid",
    customerEmail: row.customer_email,
    deliveryAddress: row.delivery_address,
    note: row.note,
    consentAt: row.consent_at,
    subtotalPaise: row.subtotal_paise,
    items,
  };
}

export function updateOrderStatus(
  reference: string,
  status: OrderStatus,
  db: Database.Database = getDb(),
): OrderDetail | null {
  const info = db
    .prepare(
      "UPDATE orders SET status = ?, updated_at = datetime('now') WHERE reference = ?",
    )
    .run(status, reference);
  if (info.changes === 0) return null;
  return getOrderDetail(reference, db);
}

export function createOrder(
  input: {
    items: readonly CheckoutItemInput[];
    customer: CheckoutCustomerInput;
    requiredPriceReview?: boolean;
  },
  db: Database.Database = getDb(),
): CreateOrderResult {
  const { customer } = input;

  const fieldErrors: Record<string, string> = {};
  const name = customer.name.trim();
  const mobile = customer.mobile.replace(/\s+/g, "");
  const email = customer.email?.trim() || null;
  const address = customer.address.trim();
  const pincode = customer.pincode.trim();
  const note = customer.note?.trim() || null;

  if (name.length < 2) fieldErrors.name = "Enter your full name.";
  if (!/^[6-9][0-9]{9}$/.test(mobile))
    fieldErrors.mobile = "Enter a valid 10-digit Indian mobile number.";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    fieldErrors.email = "Enter a valid email address or leave it blank.";
  if (address.length < 10)
    fieldErrors.address = "Enter your full delivery address (at least 10 characters).";
  if (!/^[1-9][0-9]{5}$/.test(pincode))
    fieldErrors.pincode = "Enter a valid six-digit pincode.";
  if (note && note.length > 500)
    fieldErrors.note = "Note must be 500 characters or fewer.";

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, code: "validation", error: "Please correct the highlighted fields.", fieldErrors };
  }

  const pincodeResult = lookupPincode(pincode, db);
  if (!pincodeResult.ok) {
    return { ok: false, code: "pincode", error: pincodeResult.error };
  }
  if (pincodeResult.state !== "serviceable") {
    return {
      ok: false,
      code: "pincode",
      error: pincodeResult.message,
      guidance: pincodeResult.guidance,
    };
  }

  const pricing = priceCartLines(input.items, db);
  if (!pricing.ok) {
    return {
      ok: false,
      code: "unavailable",
      error: pricing.error,
    };
  }
  if (pricing.drift || input.requiredPriceReview) {
    return {
      ok: false,
      code: "price_changed",
      error: "Some prices changed. Review the updated total before submitting again.",
      lines: pricing.lines,
      subtotalPaise: pricing.subtotalPaise,
    };
  }

  const run = db.transaction((): OrderDetail => {
    const now = new Date();
    const consentAt = now.toISOString();
    let reference = generateReference(now);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const exists = db
        .prepare("SELECT 1 FROM orders WHERE reference = ?")
        .get(reference);
      if (!exists) break;
      reference = generateReference(now);
    }
    const info = db
      .prepare(
        `INSERT INTO orders
           (reference, status, payment_status, customer_name, customer_mobile, customer_email,
            delivery_address, pincode, note, consent_at, subtotal_paise, total_paise)
         VALUES (?, 'new', 'unpaid', ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        reference,
        name,
        mobile,
        email,
        address,
        pincode,
        note,
        consentAt,
        pricing.subtotalPaise,
        pricing.subtotalPaise,
      );
    const orderId = Number(info.lastInsertRowid);
    const insertItem = db.prepare(
      `INSERT INTO order_items
         (order_id, product_id, variant_id, product_name, product_slug, variant_name,
          sku, unit_price_paise, quantity, line_total_paise)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const line of pricing.lines) {
      const variant = getVariantForPricing(line.variantId, db) as VariantPricingRow;
      insertItem.run(
        orderId,
        variant.productId,
        variant.id,
        line.productName,
        line.productSlug,
        line.variantName,
        line.sku,
        line.unitPricePaise,
        line.quantity,
        line.lineTotalPaise,
      );
    }
    return getOrderDetail(reference, db) as OrderDetail;
  });

  try {
    return { ok: true, order: run() };
  } catch {
    return { ok: false, code: "server", error: "We could not save your order request. Please try again." };
  }
}
