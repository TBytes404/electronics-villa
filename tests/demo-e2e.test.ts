import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { saveProduct } from "@/lib/commerce/admin-catalogue";
import {
  confirmCatalogueImport,
  previewCatalogueCsv,
  CATALOGUE_IMPORT_HEADERS,
} from "@/lib/commerce/catalogue-import";
import {
  hashPassword,
  verifyAdminPassword,
} from "@/lib/commerce/auth/password";
import {
  createAdminSession,
  validateSessionToken,
} from "@/lib/commerce/auth/session";
import { stringifyCsv } from "@/lib/commerce/csv";
import { closeDb, getDb } from "@/lib/commerce/db/connection";
import { seedDemoData } from "@/lib/commerce/demo-seed";
import { lookupPincode } from "@/lib/commerce/pincode";
import { listAuditEntries, writeAudit } from "@/lib/commerce/repositories/audit";
import {
  createOrder,
  getOrderDetail,
  listOrders,
  priceCartLines,
  updateOrderStatus,
} from "@/lib/commerce/repositories/orders";
import { listPincodes, upsertPincode } from "@/lib/commerce/repositories/pincodes";
import {
  getAdminProductBySlug,
  listPublishedProducts,
} from "@/lib/commerce/repositories/products";
import type { AdminProductRecord } from "@/lib/commerce/types";

let dataDir: string;

beforeEach(() => {
  closeDb();
  dataDir = mkdtempSync(path.join(tmpdir(), "ev-demo-e2e-test-"));
  process.env.DATA_DIR = dataDir;
});

afterEach(() => {
  closeDb();
  delete process.env.DATA_DIR;
  delete process.env.ADMIN_PASSWORD_HASH;
  delete process.env.ADMIN_PASSWORD;
  rmSync(dataDir, { recursive: true, force: true });
});

function pricedProductPayload(
  product: AdminProductRecord,
  sellingPricePaise: number,
) {
  return {
    slug: product.slug,
    name: product.name,
    category: product.category,
    shortDescription: product.shortDescription,
    description: product.description,
    mediaKey: product.mediaKey,
    keywords: product.keywords,
    badge: product.badge,
    status: product.status,
    variants: product.variants.map((variant, index) => ({
      id: variant.id,
      sku: variant.sku,
      name: variant.name,
      colour: variant.colour,
      capacity: variant.capacity,
      modelNumber: variant.modelNumber,
      mrpPaise: variant.mrpPaise,
      sellingPricePaise:
        index === 0 ? sellingPricePaise : variant.sellingPricePaise,
      stockStatus: index === 0 ? ("in_stock" as const) : variant.stockStatus,
      stockQuantity: index === 0 ? 7 : variant.stockQuantity,
      active: true,
    })),
  };
}

describe("demo seed data", () => {
  it("prices and stocks seeded variants, adds pincodes and demo orders idempotently", () => {
    const db = getDb();
    const first = seedDemoData(db);
    expect(first.variantsUpdated).toBe(27);
    expect(first.pincodesInserted).toBe(8);
    expect(first.ordersInserted).toBe(3);

    const published = listPublishedProducts();
    expect(published).toHaveLength(17);
    for (const product of published) {
      expect(product.variants.length).toBeGreaterThan(0);
      for (const variant of product.variants) {
        expect(variant.sellingPricePaise).not.toBeNull();
        expect(variant.mrpPaise).not.toBeNull();
        expect(variant.stockStatus).toBe("in_stock");
        expect(variant.stockQuantity).toBeGreaterThan(0);
        expect(variant.purchasable).toBe(true);
      }
    }

    expect(listPincodes()).toHaveLength(8);
    expect(lookupPincode("110032")).toMatchObject({
      ok: true,
      state: "serviceable",
    });
    expect(lookupPincode("302001")).toMatchObject({
      ok: true,
      state: "manual_confirmation",
    });
    expect(lookupPincode("194101")).toMatchObject({
      ok: true,
      state: "not_serviceable",
    });

    const orders = listOrders();
    expect(orders).toHaveLength(3);
    expect(
      getOrderDetail("EV-20270101-DEMO01", db)?.items.length,
    ).toBeGreaterThan(0);

    const second = seedDemoData(db);
    expect(second).toEqual({
      variantsUpdated: 0,
      pincodesInserted: 0,
      ordersInserted: 0,
    });

    // Admin price edits are not overwritten by a later demo seed run.
    db.prepare(
      "UPDATE variants SET selling_price_paise = 12345 WHERE sku = ?",
    ).run("EV-GALAXY-Z-FLIP-STANDARD");
    seedDemoData(db);
    expect(
      getAdminProductBySlug("galaxy-z-flip")?.variants[0].sellingPricePaise,
    ).toBe(12345);
  });
});

describe("phase 1 end-to-end flow", () => {
  it("completes admin, import, pincode, checkout and order lifecycle", () => {
    const db = getDb();
    process.env.ADMIN_PASSWORD_HASH = hashPassword("e2e-password");
    expect(verifyAdminPassword("wrong-password")).toEqual({
      ok: false,
      reason: "invalid",
    });
    expect(verifyAdminPassword("e2e-password")).toEqual({ ok: true });
    const session = createAdminSession();
    expect(validateSessionToken(session.token)).not.toBeNull();
    writeAudit({
      actor: "admin",
      action: "admin.sign_in",
      entityType: "session",
      outcome: "success",
    });

    // Admin prices and enables a seeded variant.
    const fold = getAdminProductBySlug("galaxy-z-flip")!;
    const saved = saveProduct(pricedProductPayload(fold, 8999900), fold.id);
    expect(saved.ok).toBe(true);
    expect(
      listPublishedProducts()
        .find((product) => product.slug === "galaxy-z-flip")
        ?.variants[0],
    ).toMatchObject({
      sellingPricePaise: 8999900,
      stockStatus: "in_stock",
      purchasable: true,
    });

    // Admin imports a new CSV product.
    const csvText = stringifyCsv([
      [...CATALOGUE_IMPORT_HEADERS],
      [
        "EV-E2E-IMPORTED",
        "e2e-imported-phone",
        "E2E Imported Phone",
        "smartphones",
        "Standard 128GB",
        "Blue",
        "128GB",
        "SM-E2E",
        "54999",
        "49999",
        "in_stock",
        "3",
        "galaxy-s-series",
        "published",
      ],
    ]);
    const preview = previewCatalogueCsv({
      filename: "e2e.csv",
      text: csvText,
    });
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    writeAudit({
      actor: "admin",
      action: "import.preview",
      entityType: "import",
      entityRef: String(preview.jobId),
      outcome: "success",
      metadata: { rowCount: 1 },
    });
    expect(confirmCatalogueImport(preview.preview.token, db)).toMatchObject({
      ok: true,
      creates: 1,
      updates: 0,
    });
    writeAudit({
      actor: "admin",
      action: "import.confirm",
      entityType: "import",
      entityRef: String(preview.jobId),
      outcome: "success",
      metadata: { creates: 1, updates: 0, unchanged: 0 },
    });

    // Admin adds a serviceable pincode.
    upsertPincode("110032", "serviceable", "E2E pincode");

    // Guest prices cart server-side and submits an unpaid order request.
    const imported = getAdminProductBySlug("e2e-imported-phone")!;
    const variantId = imported.variants[0].id;
    const pricing = priceCartLines([
      { variantId, quantity: 2, expectedUnitPricePaise: 4999900 },
    ]);
    expect(pricing.ok).toBe(true);
    if (!pricing.ok) return;
    expect(pricing.subtotalPaise).toBe(9999800);

    const created = createOrder({
      items: [
        { variantId, quantity: 2, expectedUnitPricePaise: 4999900 },
      ],
      customer: {
        name: "E2E Customer",
        mobile: "9876501234",
        email: null,
        address: "123 E2E Road, Seelampur, Delhi 110032",
        pincode: "110032",
        note: "Call before delivery",
      },
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const reference = created.order.reference;
    expect(created.order.paymentStatus).toBe("unpaid");
    expect(created.order.status).toBe("new");

    // Admin sees the order and updates its follow-up status.
    expect(
      listOrders({ query: reference }).map((order) => order.reference),
    ).toContain(reference);
    const detail = getOrderDetail(reference)!;
    expect(detail.items[0]).toMatchObject({
      sku: "EV-E2E-IMPORTED",
      unitPricePaise: 4999900,
      quantity: 2,
    });
    const updatedOrder = updateOrderStatus(reference, "contacted");
    expect(updatedOrder).toMatchObject({
      status: "contacted",
      paymentStatus: "unpaid",
    });
    writeAudit({
      actor: "admin",
      action: "order.status",
      entityType: "order",
      entityRef: reference,
      outcome: "success",
      metadata: { from: "new", to: "contacted" },
    });

    // A later price edit appears on the storefront but not in order snapshots.
    const importedAfterCheckout = getAdminProductBySlug("e2e-imported-phone")!;
    const priceUpdate = saveProduct(
      pricedProductPayload(importedAfterCheckout, 5999900),
      importedAfterCheckout.id,
    );
    expect(priceUpdate.ok).toBe(true);
    expect(
      listPublishedProducts()
        .find((product) => product.slug === "e2e-imported-phone")
        ?.variants[0].sellingPricePaise,
    ).toBe(5999900);
    const snapshot = getOrderDetail(reference)!;
    expect(snapshot.items[0].unitPricePaise).toBe(4999900);
    expect(snapshot.items[0].lineTotalPaise).toBe(9999800);
    expect(snapshot.totalPaise).toBe(9999800);
    expect(snapshot.customerName).toBe("E2E Customer");

    const auditActions = listAuditEntries().map((entry) => entry.action);
    expect(auditActions).toContain("admin.sign_in");
    expect(auditActions).toContain("import.preview");
    expect(auditActions).toContain("import.confirm");
    expect(auditActions).toContain("order.status");
  });
});
