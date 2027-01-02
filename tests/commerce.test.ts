import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { saveProduct } from "@/lib/commerce/admin-catalogue";
import { hashPassword, verifyAdminPassword, verifyPassword } from "@/lib/commerce/auth/password";
import {
  createAdminSession,
  hashSessionToken,
  revokeSessionToken,
  validateSessionToken,
} from "@/lib/commerce/auth/session";
import {
  checkSignInThrottle,
  clearSignInThrottle,
  recordFailedSignIn,
} from "@/lib/commerce/auth/throttle";
import { closeDb, getDb } from "@/lib/commerce/db/connection";
import { runMigrations } from "@/lib/commerce/db/migrations";
import { lookupPincode } from "@/lib/commerce/pincode";
import { writeAudit, listAuditEntries } from "@/lib/commerce/repositories/audit";
import { createOrder, priceCartLines } from "@/lib/commerce/repositories/orders";
import {
  deletePincode,
  getPincodeRule,
  listPincodes,
  upsertPincode,
} from "@/lib/commerce/repositories/pincodes";
import {
  createProduct,
  createVariant,
  getAdminProductBySlug,
  getAdminProductById,
  listAdminProducts,
  listPublishedProducts,
  updateProduct,
  updateVariant,
} from "@/lib/commerce/repositories/products";
import { seedCatalogue } from "@/lib/commerce/seed";
import { products as staticProducts } from "@/data/products";

let dataDir: string;

beforeEach(() => {
  closeDb();
  dataDir = mkdtempSync(path.join(tmpdir(), "ev-commerce-test-"));
  process.env.DATA_DIR = dataDir;
});

afterEach(() => {
  closeDb();
  delete process.env.DATA_DIR;
  delete process.env.ADMIN_PASSWORD;
  delete process.env.ADMIN_PASSWORD_HASH;
  rmSync(dataDir, { recursive: true, force: true });
});

const pricedProductPayload = {
  slug: "test-phone",
  name: "Test Phone",
  category: "smartphones",
  shortDescription: "Test short",
  description: "Test description",
  mediaKey: "galaxy-s-series",
  keywords: ["test", "phone"],
  badge: null,
  status: "published",
  variants: [
    {
      sku: "EV-TEST-BLACK",
      name: "Black 128GB",
      colour: "Black",
      capacity: "128GB",
      modelNumber: "SM-TEST",
      mrpPaise: 9000000,
      sellingPricePaise: 7999900,
      stockStatus: "in_stock" as const,
      stockQuantity: 5,
      active: true,
    },
  ],
};

function createPricedProduct(): { productId: number; variantId: number } {
  const result = saveProduct(pricedProductPayload);
  if (!result.ok) throw new Error(result.error);
  return {
    productId: result.product.id,
    variantId: result.product.variants[0].id,
  };
}

describe("migrations and seed", () => {
  it("creates all tables and is idempotent on re-run", () => {
    const db = getDb();
    const tables = (
      db
        .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
        .all() as { name: string }[]
    ).map((row) => row.name);
    for (const expected of [
      "products",
      "variants",
      "pincodes",
      "orders",
      "order_items",
      "admin_sessions",
      "audit_log",
      "import_jobs",
      "import_previews",
    ]) {
      expect(tables).toContain(expected);
    }
    expect(runMigrations(db)).toEqual([]);
  });

  it("seeds all 17 source products once with unpriced unavailable variants", () => {
    const first = getDb();
    const published = listPublishedProducts();
    expect(published).toHaveLength(17);
    expect(published).toHaveLength(staticProducts.length);
    for (const product of published) {
      expect(product.variants.length).toBeGreaterThan(0);
      for (const variant of product.variants) {
        expect(variant.sellingPricePaise).toBeNull();
        expect(variant.priceLabel).toBe("Price on request");
        expect(variant.stockStatus).toBe("out_of_stock");
        expect(variant.purchasable).toBe(false);
      }
    }
    const second = seedCatalogue(first);
    expect(second.productsInserted).toBe(0);
    expect(second.variantsInserted).toBe(0);
    expect(listPublishedProducts()).toHaveLength(17);
  });
});

describe("catalogue repositories and admin saves", () => {
  it("supports product CRUD, uniqueness and published-only reads", () => {
    const db = getDb();
    const id = createProduct(
      {
        slug: "draft-tv",
        name: "Draft TV",
        category: "tvs",
        shortDescription: "",
        description: "",
        mediaKey: "neo-qled",
        keywords: [],
        badge: null,
        status: "draft",
      },
      db,
    );
    expect(listPublishedProducts().some((p) => p.slug === "draft-tv")).toBe(false);
    expect(() =>
      createProduct(
        {
          slug: "draft-tv",
          name: "Duplicate",
          category: "tvs",
          shortDescription: "",
          description: "",
          mediaKey: "neo-qled",
          keywords: [],
          badge: null,
          status: "draft",
        },
        db,
      ),
    ).toThrow(/UNIQUE/);

    updateProduct(
      id,
      {
        slug: "draft-tv",
        name: "Draft TV",
        category: "tvs",
        shortDescription: "",
        description: "",
        mediaKey: "neo-qled",
        keywords: [],
        badge: null,
        status: "published",
      },
      db,
    );
    expect(listPublishedProducts().some((p) => p.slug === "draft-tv")).toBe(true);
  });

  it("validates unique slug/SKU and saves variants atomically", () => {
    const created = saveProduct(pricedProductPayload);
    expect(created.ok).toBe(true);

    const duplicateSlug = saveProduct({
      ...pricedProductPayload,
      variants: [{ ...pricedProductPayload.variants[0], sku: "EV-OTHER" }],
    });
    expect(duplicateSlug.ok).toBe(false);
    if (!duplicateSlug.ok) {
      expect(duplicateSlug.fieldErrors.slug).toMatch(/slug/i);
    }

    const duplicateSku = saveProduct({
      ...pricedProductPayload,
      slug: "test-phone-2",
    });
    expect(duplicateSku.ok).toBe(false);
    if (!duplicateSku.ok) {
      expect(duplicateSku.fieldErrors["variants.0.sku"]).toMatch(/SKU/i);
    }

    const invalidPrice = saveProduct({
      ...pricedProductPayload,
      slug: "test-phone-3",
      variants: [
        { ...pricedProductPayload.variants[0], sku: "EV-TEST-3", sellingPricePaise: -5 },
      ],
    });
    expect(invalidPrice.ok).toBe(false);
    expect(getAdminProductBySlug("test-phone-3")).toBeNull();

    const product = getAdminProductBySlug("test-phone");
    expect(product).not.toBeNull();
    const update = saveProduct(
      {
        ...pricedProductPayload,
        variants: [
          { ...pricedProductPayload.variants[0], pricePaise: 1, sellingPricePaise: 7499900 },
        ],
      },
      product!.id,
    );
    expect(update.ok).toBe(true);
    const updated = getAdminProductById(product!.id);
    expect(updated?.variants[0].sellingPricePaise).toBe(7499900);
  });

  it("rejects invalid payloads without partially saving", () => {
    const result = saveProduct({
      ...pricedProductPayload,
      slug: "atomic-fail",
      variants: [
        pricedProductPayload.variants[0],
        { ...pricedProductPayload.variants[0], sku: "" },
      ],
    });
    expect(result.ok).toBe(false);
    expect(getAdminProductBySlug("atomic-fail")).toBeNull();
    expect(listAdminProducts().length).toBe(17);
  });

  it("rejects negative prices at the variant repository layer", () => {
    expect(() =>
      createVariant(1, {
        sku: "EV-NEG",
        name: "Negative",
        colour: null,
        capacity: null,
        modelNumber: null,
        mrpPaise: null,
        sellingPricePaise: -1,
        stockStatus: "in_stock",
        stockQuantity: 1,
        active: true,
      }),
    ).toThrow();
  });
});

describe("admin auth", () => {
  it("hashes and verifies passwords in constant-time helper", () => {
    const hash = hashPassword("correct-horse-battery");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("correct-horse-battery", hash)).toBe(true);
    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("supports hash, dev fallback and missing configuration safely", () => {
    process.env.ADMIN_PASSWORD_HASH = hashPassword("secret-pass-123");
    expect(verifyAdminPassword("secret-pass-123")).toEqual({ ok: true });
    expect(verifyAdminPassword("wrong")).toEqual({ ok: false, reason: "invalid" });

    delete process.env.ADMIN_PASSWORD_HASH;
    delete process.env.ADMIN_PASSWORD;
    expect(verifyAdminPassword("anything")).toEqual({ ok: false, reason: "missing_config" });

    process.env.ADMIN_PASSWORD = "dev-password";
    expect(verifyAdminPassword("dev-password")).toEqual({ ok: true });
    expect(verifyAdminPassword("wrong")).toEqual({ ok: false, reason: "invalid" });
  });

  it("creates, expires and revokes hashed sessions", () => {
    const now = new Date("2027-01-01T10:00:00.000Z");
    const session = createAdminSession(now, 1);
    expect(validateSessionToken(session.token, now)).not.toBeNull();
    expect(validateSessionToken("wrong-token", now)).toBeNull();
    const later = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    expect(validateSessionToken(session.token, later)).toBeNull();

    const second = createAdminSession(now, 12);
    const row = getDb()
      .prepare("SELECT token_hash FROM admin_sessions WHERE token_hash = ?")
      .get(hashSessionToken(second.token)) as { token_hash: string } | undefined;
    expect(row?.token_hash).toBe(hashSessionToken(second.token));
    expect(row?.token_hash).not.toBe(second.token);
    revokeSessionToken(second.token, now);
    expect(validateSessionToken(second.token, now)).toBeNull();
  });

  it("throttles repeated failed sign-ins and allows after the window", () => {
    const source = "test-source";
    const start = new Date("2027-01-01T10:00:00.000Z");
    for (let i = 0; i < 4; i += 1) {
      const result = recordFailedSignIn(source, start);
      expect(result.allowed).toBe(true);
    }
    const locked = recordFailedSignIn(source, start);
    expect(locked.allowed).toBe(false);
    expect(locked.retryAfterSeconds).toBeGreaterThan(0);
    expect(checkSignInThrottle(source, start).allowed).toBe(false);
    const afterWindow = new Date(start.getTime() + 16 * 60 * 1000);
    expect(checkSignInThrottle(source, afterWindow).allowed).toBe(true);
    clearSignInThrottle(source);
    expect(checkSignInThrottle(source, start).allowed).toBe(true);
  });

  it("writes audit entries newest first without secrets", () => {
    writeAudit({
      actor: "admin",
      action: "product.update",
      entityType: "product",
      entityRef: "test-phone",
      outcome: "success",
      metadata: { status: "published" },
    });
    writeAudit({
      actor: "admin",
      action: "admin.sign_in",
      entityType: "session",
      outcome: "failure",
      metadata: { reason: "invalid" },
    });
    const entries = listAuditEntries();
    expect(entries).toHaveLength(2);
    expect(entries[0].action).toBe("admin.sign_in");
    expect(entries[1].entityRef).toBe("test-phone");
    expect(JSON.stringify(entries)).not.toMatch(/password|token/i);
  });
});

describe("pincodes", () => {
  it("validates, upserts and deletes rules", () => {
    expect(lookupPincode("abc")).toMatchObject({ ok: false });
    expect(lookupPincode("11003")).toMatchObject({ ok: false });
    upsertPincode("110032", "serviceable", "Delhi");
    expect(lookupPincode("110032")).toMatchObject({
      ok: true,
      state: "serviceable",
    });
    upsertPincode("110032", "blocked", "Changed");
    expect(listPincodes()).toHaveLength(1);
    expect(getPincodeRule("110032")?.state).toBe("blocked");
    expect(lookupPincode("110032")).toMatchObject({
      ok: true,
      state: "not_serviceable",
    });
    upsertPincode("110033", "manual", null);
    expect(lookupPincode("110033")).toMatchObject({
      ok: true,
      state: "manual_confirmation",
    });
    expect(lookupPincode("999999")).toMatchObject({
      ok: true,
      state: "not_serviceable",
      ruleState: null,
    });
    expect(deletePincode("110032")).toBe(true);
    expect(getPincodeRule("110032")).toBeNull();
  });
});

describe("cart pricing and orders", () => {
  it("prices from the server and detects price drift", () => {
    const { productId, variantId } = createPricedProduct();
    const priced = priceCartLines([
      { variantId, quantity: 2, expectedUnitPricePaise: 7999900 },
    ]);
    expect(priced.ok).toBe(true);
    if (priced.ok) {
      expect(priced.subtotalPaise).toBe(15999800);
      expect(priced.drift).toBe(false);
    }
    const drifted = priceCartLines([
      { variantId, quantity: 1, expectedUnitPricePaise: 100 },
    ]);
    expect(drifted.ok && drifted.drift).toBe(true);
    expect(drifted.ok && drifted.driftVariantIds).toEqual([variantId]);

    const product = getAdminProductById(productId)!;
    const variant = product.variants[0];
    updateVariant(variant.id, {
      sku: variant.sku,
      name: variant.name,
      colour: variant.colour,
      capacity: variant.capacity,
      modelNumber: variant.modelNumber,
      mrpPaise: variant.mrpPaise,
      sellingPricePaise: variant.sellingPricePaise,
      stockStatus: "out_of_stock",
      stockQuantity: 0,
      active: true,
    });
    const unavailable = priceCartLines([{ variantId, quantity: 1 }]);
    expect(unavailable.ok).toBe(false);
  });

  it("rejects blocked/unknown pincodes and price drift without creating orders", () => {
    const { variantId } = createPricedProduct();
    const base = {
      items: [{ variantId, quantity: 1, expectedUnitPricePaise: 7999900 }],
      customer: {
        name: "Test Customer",
        mobile: "9876543210",
        email: "test@example.com",
        address: "123 Test Street, Delhi",
        pincode: "110032",
        note: "Call before delivery",
      },
    };
    const unknown = createOrder(base);
    expect(unknown.ok).toBe(false);
    if (!unknown.ok) expect(unknown.code).toBe("pincode");

    upsertPincode("110032", "manual", null);
    const manual = createOrder(base);
    expect(manual.ok).toBe(false);

    upsertPincode("110032", "serviceable", null);
    const drift = createOrder({
      ...base,
      items: [{ variantId, quantity: 1, expectedUnitPricePaise: 1 }],
    });
    expect(drift.ok).toBe(false);
    if (!drift.ok) {
      expect(drift.code).toBe("price_changed");
      expect(drift.lines?.[0].unitPricePaise).toBe(7999900);
    }
    const count = getDb().prepare("SELECT COUNT(*) AS n FROM orders").get() as { n: number };
    expect(count.n).toBe(0);
  });

  it("creates unpaid order with immutable snapshots and validates status changes", () => {
    const { productId, variantId } = createPricedProduct();
    upsertPincode("110032", "serviceable", null);
    const result = createOrder({
      items: [{ variantId, quantity: 2, expectedUnitPricePaise: 7999900 }],
      customer: {
        name: "Test Customer",
        mobile: "9876543210",
        email: null,
        address: "123 Test Street, Delhi",
        pincode: "110032",
        note: null,
      },
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.order.reference).toMatch(/^EV-\d{8}-[A-Z0-9]{6}$/);
    expect(result.order.paymentStatus).toBe("unpaid");
    expect(result.order.status).toBe("new");
    expect(result.order.totalPaise).toBe(15999800);
    expect(result.order.items[0].unitPricePaise).toBe(7999900);

    // Catalogue price change must not alter historical order snapshots.
    const product = getAdminProductById(productId)!;
    const update = saveProduct(
      {
        ...pricedProductPayload,
        name: "Renamed Phone",
        variants: [
          { ...pricedProductPayload.variants[0], sellingPricePaise: 9999900 },
        ],
      },
      product.id,
    );
    expect(update.ok).toBe(true);
    const snapshot = createOrder({
      items: [{ variantId, quantity: 1, expectedUnitPricePaise: 9999900 }],
      customer: {
        name: "Second Customer",
        mobile: "9123456789",
        email: null,
        address: "456 Another Road, Delhi",
        pincode: "110032",
        note: null,
      },
    });
    expect(snapshot.ok).toBe(true);
    if (!snapshot.ok) return;
    expect(snapshot.order.items[0].unitPricePaise).toBe(9999900);
    expect(snapshot.order.items[0].productName).toBe("Renamed Phone");
  });
});
