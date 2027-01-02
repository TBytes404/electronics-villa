import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { parseCsv, stringifyCsv } from "@/lib/commerce/csv";
import {
  CATALOGUE_IMPORT_HEADERS,
  IMPORT_PREVIEW_TTL_MS,
  MAX_IMPORT_FILE_BYTES,
  buildCatalogueExportCsv,
  buildCatalogueTemplateCsv,
  confirmCatalogueImport,
  previewCatalogueCsv,
  validateCatalogueCsv,
  validateImportFileMeta,
  type CatalogueImportHeader,
} from "@/lib/commerce/catalogue-import";
import { closeDb, getDb } from "@/lib/commerce/db/connection";
import {
  getAdminProductBySlug,
  listAdminProducts,
  listPublishedProducts,
} from "@/lib/commerce/repositories/products";
import {
  getImportPreview,
  listImportJobs,
} from "@/lib/commerce/repositories/imports";

let dataDir: string;

beforeEach(() => {
  closeDb();
  dataDir = mkdtempSync(path.join(tmpdir(), "ev-import-test-"));
  process.env.DATA_DIR = dataDir;
});

afterEach(() => {
  closeDb();
  delete process.env.DATA_DIR;
  rmSync(dataDir, { recursive: true, force: true });
});

type ImportRowInput = Partial<Record<CatalogueImportHeader, string>>;

function importRow(overrides: ImportRowInput = {}): string[] {
  const base: Record<CatalogueImportHeader, string> = {
    sku: "EV-IMPORT-NEW-BLACK",
    product_slug: "import-test-product",
    product_name: "Import Test Product",
    category: "smartphones",
    variant_name: "Black 128GB",
    colour: "Black",
    capacity: "128GB",
    model_number: "SM-IMP",
    mrp: "90000",
    selling_price: "79999",
    stock_status: "in_stock",
    stock_quantity: "5",
    image_reference: "galaxy-s-series",
    status: "published",
  };
  return CATALOGUE_IMPORT_HEADERS.map((header) => overrides[header] ?? base[header]);
}

function csv(rows: string[][]): string {
  return stringifyCsv([[...CATALOGUE_IMPORT_HEADERS], ...rows]);
}

const existingSku = "EV-GALAXY-S-SERIES-PHANTOM-BLACK";
const noChangeRow = importRow({
  sku: "EV-GALAXY-Z-FLIP-STANDARD",
  product_slug: "galaxy-z-flip",
  product_name: "Galaxy Z Flip",
  category: "smartphones",
  variant_name: "Standard",
  colour: "",
  capacity: "",
  model_number: "",
  mrp: "",
  selling_price: "",
  stock_status: "out_of_stock",
  stock_quantity: "0",
  image_reference: "galaxy-z-flip",
  status: "published",
});

describe("CSV template and catalogue export", () => {
  it("produces a template with the documented header columns", () => {
    const rows = parseCsv(buildCatalogueTemplateCsv());
    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual([...CATALOGUE_IMPORT_HEADERS]);
  });

  it("exports current catalogue rows in the same header format", () => {
    const rows = parseCsv(buildCatalogueExportCsv());
    expect(rows[0]).toEqual([...CATALOGUE_IMPORT_HEADERS]);
    expect(rows.length).toBeGreaterThan(1);
    const dataRows = rows.slice(1);
    const index = new Map(
      CATALOGUE_IMPORT_HEADERS.map((header, i) => [header, i]),
    );
    const galaxy = dataRows.find(
      (row) => row[index.get("sku")!] === existingSku,
    );
    expect(galaxy).toBeDefined();
    expect(galaxy?.[index.get("product_slug")!]).toBe("galaxy-s-series");
    expect(galaxy?.[index.get("selling_price")!]).toBe("");
    expect(galaxy?.[index.get("stock_status")!]).toBe("out_of_stock");
    expect(galaxy?.[index.get("status")!]).toBe("published");
  });
});

describe("CSV upload validation", () => {
  it("validates extension, MIME type and size limits", () => {
    expect(
      validateImportFileMeta({
        filename: "catalogue.csv",
        mime: "text/csv",
        size: 100,
      }).ok,
    ).toBe(true);
    expect(
      validateImportFileMeta({
        filename: "catalogue.xlsx",
        mime:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        size: 100,
      }).ok,
    ).toBe(false);
    expect(
      validateImportFileMeta({
        filename: "catalogue.csv",
        mime: "application/pdf",
        size: 100,
      }).ok,
    ).toBe(false);
    expect(
      validateImportFileMeta({
        filename: "catalogue.csv",
        mime: "text/csv",
        size: MAX_IMPORT_FILE_BYTES + 1,
      }).ok,
    ).toBe(false);
  });

  it("rejects malformed headers and rows without changing catalogue data", () => {
    const before = JSON.stringify(listAdminProducts());

    const missingHeader = stringifyCsv([
      ["sku", "product_slug", "product_name"],
      ["EV-X", "x", "X"],
    ]);
    const missingResult = validateCatalogueCsv(missingHeader);
    expect(missingResult.ok).toBe(false);
    if (!missingResult.ok) {
      expect(missingResult.errors.some((e) => /Missing required column/i.test(e.message))).toBe(true);
    }

    const headers = [...CATALOGUE_IMPORT_HEADERS];
    const unknownHeader = stringifyCsv([
      [...headers, "extra_column"],
      [...importRow(), "extra"],
    ]);
    const unknownResult = validateCatalogueCsv(unknownHeader);
    expect(unknownResult.ok).toBe(false);

    const badRows = csv([
      importRow(),
      importRow(), // duplicate SKU
      importRow({
        sku: "EV-BAD-PRICE",
        product_slug: "other-product",
        product_name: "Other Product",
        selling_price: "12.345",
      }),
      importRow({
        sku: "EV-BAD-CATEGORY",
        product_slug: "other-product",
        product_name: "Other Product",
        category: "furniture",
      }),
      importRow({
        sku: "EV-INCONSISTENT",
        product_slug: "import-test-product",
        product_name: "Different Product Name",
      }),
      importRow({
        sku: "EV-BAD-STOCK",
        product_slug: "another-product",
        product_name: "Another Product",
        stock_quantity: "-1",
        image_reference: "missing-media",
      }),
    ]);
    const result = validateCatalogueCsv(badRows);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      const fields = result.errors.map((error) => error.field);
      expect(fields).toContain("sku");
      expect(fields).toContain("selling_price");
      expect(fields).toContain("category");
      expect(fields).toContain("product_name");
      expect(fields).toContain("stock_quantity");
      expect(fields).toContain("image_reference");
    }

    const preview = previewCatalogueCsv({
      filename: "invalid.csv",
      text: badRows,
    });
    expect(preview.ok).toBe(false);
    if (!preview.ok) expect(preview.errors.length).toBeGreaterThan(0);
    expect(JSON.stringify(listAdminProducts())).toBe(before);
    const jobs = listImportJobs();
    expect(jobs[0].status).toBe("rejected");
    expect(jobs[0].summary).toMatchObject({ errorCount: expect.any(Number) });
  });

  it("rejects SKU reassigned to a different product slug", () => {
    const result = validateCatalogueCsv(
      csv([
        importRow({
          sku: existingSku,
          product_slug: "some-other-slug",
          product_name: "Other",
          variant_name: "Phantom Black",
        }),
      ]),
    );
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(
        result.errors.some(
          (error) =>
            error.field === "product_slug" &&
            /already belongs to product/i.test(error.message),
        ),
      ).toBe(true);
    }
  });
});

describe("preview and confirmed CSV import", () => {
  it("previews creates, updates and no-changes without writing", () => {
    const text = csv([
      importRow(),
      importRow({
        sku: existingSku,
        product_slug: "galaxy-s-series",
        product_name: "Galaxy S Series Updated",
        category: "smartphones",
        variant_name: "Phantom Black",
        colour: "",
        capacity: "",
        model_number: "",
        mrp: "",
        selling_price: "79999",
        stock_status: "in_stock",
        stock_quantity: "4",
        image_reference: "galaxy-s-series",
        status: "published",
      }),
      noChangeRow,
    ]);

    const before = JSON.stringify(listAdminProducts());
    const result = previewCatalogueCsv({ filename: "catalogue.csv", text });
    expect(result.ok).toBe(true);
    if (!result.ok) return;

    expect(result.preview.summary).toEqual({
      total: 3,
      creates: 1,
      updates: 1,
      unchanged: 1,
    });
    const bySku = new Map(result.preview.rows.map((row) => [row.sku, row]));
    expect(bySku.get("EV-IMPORT-NEW-BLACK")?.action).toBe("create");
    const update = bySku.get(existingSku);
    expect(update?.action).toBe("update");
    expect(update?.changes.map((change) => change.field)).toEqual(
      expect.arrayContaining([
        "product_name",
        "selling_price",
        "stock_status",
        "stock_quantity",
      ]),
    );
    expect(bySku.get("EV-GALAXY-Z-FLIP-STANDARD")?.action).toBe("no_change");

    // Preview must not write catalogue data and persists the token.
    expect(JSON.stringify(listAdminProducts())).toBe(before);
    const stored = getImportPreview(result.preview.token);
    expect(stored).not.toBeNull();
    expect(new Date(stored!.expiresAt).getTime()).toBeGreaterThan(Date.now());
    const job = listImportJobs()[0];
    expect(job.id).toBe(result.jobId);
    expect(job.status).toBe("previewed");
  });

  it("applies confirmed creates and updates atomically and is idempotent", () => {
    const text = csv([
      importRow(),
      importRow({
        sku: existingSku,
        product_slug: "galaxy-s-series",
        product_name: "Galaxy S Series Updated",
        category: "smartphones",
        variant_name: "Phantom Black",
        colour: "",
        capacity: "",
        model_number: "",
        mrp: "",
        selling_price: "79999",
        stock_status: "in_stock",
        stock_quantity: "4",
        image_reference: "galaxy-s-series",
        status: "published",
      }),
      noChangeRow,
    ]);
    const preview = previewCatalogueCsv({ filename: "catalogue.csv", text });
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;

    const untouchedBefore = getAdminProductBySlug("galaxy-watch");
    const confirmed = confirmCatalogueImport(preview.preview.token);
    expect(confirmed).toMatchObject({
      ok: true,
      creates: 1,
      updates: 1,
      unchanged: 1,
    });
    const created = getAdminProductBySlug("import-test-product");
    expect(created?.status).toBe("published");
    expect(created?.variants[0]).toMatchObject({
      sku: "EV-IMPORT-NEW-BLACK",
      sellingPricePaise: 7999900,
      mrpPaise: 9000000,
      stockStatus: "in_stock",
      stockQuantity: 5,
      active: true,
    });
    const updated = getAdminProductBySlug("galaxy-s-series");
    expect(updated?.name).toBe("Galaxy S Series Updated");
    expect(
      updated?.variants.find((variant) => variant.sku === existingSku),
    ).toMatchObject({
      sellingPricePaise: 7999900,
      stockStatus: "in_stock",
      stockQuantity: 4,
    });
    expect(getAdminProductBySlug("galaxy-watch")).toEqual(untouchedBefore);
    expect(
      listPublishedProducts().some(
        (product) => product.slug === "import-test-product",
      ),
    ).toBe(true);
    const appliedJob = listImportJobs()[0];
    expect(appliedJob.status).toBe("applied");
    expect(appliedJob.appliedAt).not.toBeNull();

    // Re-uploading the same CSV previews all rows as no-ops.
    const secondPreview = previewCatalogueCsv({
      filename: "catalogue.csv",
      text,
    });
    expect(secondPreview.ok).toBe(true);
    if (!secondPreview.ok) return;
    expect(secondPreview.preview.summary).toEqual({
      total: 3,
      creates: 0,
      updates: 0,
      unchanged: 3,
    });
    const secondConfirm = confirmCatalogueImport(secondPreview.preview.token);
    expect(secondConfirm).toMatchObject({
      ok: true,
      creates: 0,
      updates: 0,
      unchanged: 3,
    });
    const db = getDb();
    const productCount = db
      .prepare("SELECT COUNT(*) AS n FROM products WHERE slug = ?")
      .get("import-test-product") as { n: number };
    const variantCount = db
      .prepare("SELECT COUNT(*) AS n FROM variants WHERE sku = ?")
      .get("EV-IMPORT-NEW-BLACK") as { n: number };
    expect(productCount.n).toBe(1);
    expect(variantCount.n).toBe(1);
  });

  it("rejects expired and already-consumed preview tokens", () => {
    const start = new Date("2027-01-02T10:00:00.000Z");
    const text = csv([importRow()]);
    const preview = previewCatalogueCsv({
      filename: "catalogue.csv",
      text,
      now: start,
    });
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;
    const expired = confirmCatalogueImport(
      preview.preview.token,
      getDb(),
      new Date(start.getTime() + IMPORT_PREVIEW_TTL_MS + 1000),
    );
    expect(expired).toMatchObject({ ok: false, code: "expired" });
    expect(getAdminProductBySlug("import-test-product")).toBeNull();

    const fresh = previewCatalogueCsv({
      filename: "catalogue.csv",
      text,
      now: start,
    });
    expect(fresh.ok).toBe(true);
    if (!fresh.ok) return;
    expect(
      confirmCatalogueImport(
        fresh.preview.token,
        getDb(),
        new Date(start.getTime() + 1000),
      ).ok,
    ).toBe(true);
    const consumed = confirmCatalogueImport(
      fresh.preview.token,
      getDb(),
      new Date(start.getTime() + 2000),
    );
    expect(consumed).toMatchObject({ ok: false, code: "consumed" });
  });

  it("rolls back all changes when applying the confirmed import fails", () => {
    const secondSku = "EV-GALAXY-S-SERIES-TITANIUM-SILVER";
    const text = csv([
      importRow({
        sku: existingSku,
        product_slug: "galaxy-s-series",
        product_name: "Galaxy S Series",
        category: "smartphones",
        variant_name: "Phantom Black",
        colour: "",
        capacity: "",
        model_number: "",
        mrp: "",
        selling_price: "11111",
        stock_status: "in_stock",
        stock_quantity: "2",
        image_reference: "galaxy-s-series",
        status: "published",
      }),
      importRow({
        sku: secondSku,
        product_slug: "galaxy-s-series",
        product_name: "Galaxy S Series",
        category: "smartphones",
        variant_name: "Titanium Silver",
        colour: "",
        capacity: "",
        model_number: "",
        mrp: "",
        selling_price: "22222",
        stock_status: "in_stock",
        stock_quantity: "2",
        image_reference: "galaxy-s-series",
        status: "published",
      }),
    ]);
    const preview = previewCatalogueCsv({ filename: "catalogue.csv", text });
    expect(preview.ok).toBe(true);
    if (!preview.ok) return;

    const db = getDb();
    db.exec(
      `CREATE TRIGGER fail_second_update
         BEFORE UPDATE OF selling_price_paise ON variants
         WHEN OLD.sku = '${secondSku}'
       BEGIN
         SELECT RAISE(ABORT, 'forced failure');
       END;`,
    );
    const result = confirmCatalogueImport(preview.preview.token, db);
    expect(result).toMatchObject({ ok: false, code: "server" });
    const product = getAdminProductBySlug("galaxy-s-series")!;
    expect(
      product.variants.find((variant) => variant.sku === existingSku)
        ?.sellingPricePaise,
    ).toBeNull();
    expect(
      product.variants.find((variant) => variant.sku === secondSku)
        ?.sellingPricePaise,
    ).toBeNull();
    expect(getImportPreview(preview.preview.token)?.consumedAt).toBeNull();
    expect(listImportJobs()[0].status).toBe("previewed");
  });
});
