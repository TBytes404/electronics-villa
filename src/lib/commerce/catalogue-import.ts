import { createHash, randomBytes } from "node:crypto";
import type Database from "better-sqlite3";

import { PRODUCT_CATEGORY_IDS, type ProductCategoryId } from "@/data/categories";
import { productMedia, type ProductMediaKey } from "@/data/media";
import { CsvParseError, parseCsv, stringifyCsv, withCsvBom } from "@/lib/commerce/csv";
import { getDb } from "@/lib/commerce/db/connection";
import {
  createImportPreview,
  getImportPreview,
  markImportPreviewConsumed,
  recordImportJob,
  updateImportJob,
} from "@/lib/commerce/repositories/imports";
import {
  PRODUCT_STATUSES,
  STOCK_STATUSES,
  formatPaise,
  type ProductStatus,
  type StockStatus,
} from "@/lib/commerce/types";

export const CATALOGUE_IMPORT_HEADERS = [
  "sku",
  "product_slug",
  "product_name",
  "category",
  "variant_name",
  "colour",
  "capacity",
  "model_number",
  "mrp",
  "selling_price",
  "stock_status",
  "stock_quantity",
  "image_reference",
  "status",
] as const;

export type CatalogueImportHeader = (typeof CATALOGUE_IMPORT_HEADERS)[number];

export const MAX_IMPORT_FILE_BYTES = 1024 * 1024;
export const MAX_IMPORT_ROWS = 5000;
export const IMPORT_PREVIEW_TTL_MS = 30 * 60 * 1000;

export const ALLOWED_CSV_MIME_TYPES: readonly string[] = [
  "text/csv",
  "application/csv",
  "text/plain",
  "application/vnd.ms-excel",
];

export function validateImportFileMeta(input: {
  filename: string;
  mime: string;
  size: number;
}): { ok: true } | { ok: false; status: number; error: string } {
  if (!input.filename.toLowerCase().endsWith(".csv")) {
    return {
      ok: false,
      status: 422,
      error: "Only .csv files are accepted. Download the CSV template to start.",
    };
  }
  const mime = input.mime.toLowerCase();
  if (mime && !ALLOWED_CSV_MIME_TYPES.includes(mime)) {
    return {
      ok: false,
      status: 422,
      error:
        "The uploaded file must be a UTF-8 CSV file with a CSV content type.",
    };
  }
  if (input.size > MAX_IMPORT_FILE_BYTES) {
    return {
      ok: false,
      status: 413,
      error: "The CSV file is larger than the 1 MB upload limit.",
    };
  }
  return { ok: true };
}

export interface ImportRowError {
  row: number;
  field: string;
  message: string;
  sku?: string;
}

export interface ParsedImportRow {
  rowNumber: number;
  sku: string;
  productSlug: string;
  productName: string;
  category: ProductCategoryId;
  variantName: string;
  colour: string | null;
  capacity: string | null;
  modelNumber: string | null;
  mrpPaise: number | null;
  sellingPricePaise: number | null;
  stockStatus: StockStatus;
  stockQuantity: number;
  imageReference: ProductMediaKey;
  status: ProductStatus;
}

export interface ImportPreviewChange {
  field: string;
  label: string;
  from: string | null;
  to: string | null;
}

export type ImportPreviewAction = "create" | "update" | "no_change";

export interface ImportPreviewRow {
  rowNumber: number;
  sku: string;
  productSlug: string;
  productName: string;
  variantName: string;
  action: ImportPreviewAction;
  changes: ImportPreviewChange[];
}

export interface ImportPreviewSummary {
  total: number;
  creates: number;
  updates: number;
  unchanged: number;
}

export interface ImportPreviewResponse {
  token: string;
  expiresAt: string;
  filename: string;
  rowCount: number;
  summary: ImportPreviewSummary;
  rows: ImportPreviewRow[];
}

type CsvValidationResult =
  | { ok: true; rows: ParsedImportRow[]; rowCount: number }
  | { ok: false; errors: ImportRowError[]; rowCount: number };

interface ExistingVariantRow {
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
  product_slug: string;
}

interface ExistingProductRow {
  id: number;
  slug: string;
  name: string;
  category: string;
  media_key: string;
  status: ProductStatus;
}

function getExistingVariantBySku(
  sku: string,
  db: Database.Database,
): ExistingVariantRow | null {
  const row = db
    .prepare(
      `SELECT v.*, p.slug AS product_slug
         FROM variants v
         JOIN products p ON p.id = v.product_id
        WHERE v.sku = ?`,
    )
    .get(sku) as ExistingVariantRow | undefined;
  return row ?? null;
}

function getExistingProductBySlug(
  slug: string,
  db: Database.Database,
): ExistingProductRow | null {
  const row = db
    .prepare(
      "SELECT id, slug, name, category, media_key, status FROM products WHERE slug = ?",
    )
    .get(slug) as ExistingProductRow | undefined;
  return row ?? null;
}

function parsePriceField(
  raw: string,
  field: string,
  addError: (field: string, message: string) => void,
): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!/^\d+(?:\.\d{1,2})?$/.test(trimmed)) {
    addError(
      field,
      "Enter a non-negative amount in rupees with up to 2 decimals, or leave blank.",
    );
    return null;
  }
  const [whole, fraction = ""] = trimmed.split(".");
  const paise = Number(whole) * 100 + Number(`${fraction}00`.slice(0, 2));
  if (!Number.isSafeInteger(paise) || paise < 0) {
    addError(field, "Enter a valid non-negative amount in rupees.");
    return null;
  }
  return paise;
}

export function validateCatalogueCsv(
  text: string,
  db: Database.Database = getDb(),
): CsvValidationResult {
  let rows: string[][];
  try {
    rows = parseCsv(text);
  } catch (error) {
    const message =
      error instanceof CsvParseError
        ? error.message
        : "Could not parse the CSV file.";
    return {
      ok: false,
      errors: [{ row: 1, field: "file", message }],
      rowCount: 0,
    };
  }

  if (rows.length === 0 || rows[0].every((cell) => cell.trim() === "")) {
    return {
      ok: false,
      errors: [
        {
          row: 1,
          field: "header",
          message: "The CSV file is empty. Include the header row.",
        },
      ],
      rowCount: 0,
    };
  }

  const headers = rows[0].map((header) => header.trim());
  const expected = [...CATALOGUE_IMPORT_HEADERS];
  const headerErrors: ImportRowError[] = [];
  const seenHeaders = new Set<string>();
  const duplicateHeaders = new Set<string>();
  for (const header of headers) {
    if (!header) continue;
    if (seenHeaders.has(header)) duplicateHeaders.add(header);
    seenHeaders.add(header);
  }
  const missing = expected.filter((header) => !seenHeaders.has(header));
  const unknown = headers.filter(
    (header) => header && !expected.includes(header as CatalogueImportHeader),
  );
  if (missing.length > 0) {
    headerErrors.push({
      row: 1,
      field: "header",
      message: `Missing required column${missing.length === 1 ? "" : "s"}: ${missing.join(", ")}.`,
    });
  }
  if (unknown.length > 0) {
    headerErrors.push({
      row: 1,
      field: "header",
      message: `Unrecognized column${unknown.length === 1 ? "" : "s"}: ${[...new Set(unknown)].join(", ")}.`,
    });
  }
  if (duplicateHeaders.size > 0) {
    headerErrors.push({
      row: 1,
      field: "header",
      message: `Duplicate column${duplicateHeaders.size === 1 ? "" : "s"}: ${[...duplicateHeaders].join(", ")}.`,
    });
  }
  if (headerErrors.length > 0) {
    return { ok: false, errors: headerErrors, rowCount: 0 };
  }

  const headerIndex = new Map<string, number>();
  headers.forEach((header, index) => headerIndex.set(header, index));
  const dataRows = rows.slice(1).filter((row) =>
    row.some((cell) => cell.trim() !== ""),
  );
  const rowCount = dataRows.length;

  if (rowCount === 0) {
    return {
      ok: false,
      errors: [
        {
          row: 2,
          field: "file",
          message: "The CSV file has no data rows.",
        },
      ],
      rowCount: 0,
    };
  }
  if (rowCount > MAX_IMPORT_ROWS) {
    return {
      ok: false,
      errors: [
        {
          row: 2,
          field: "file",
          message: `Import a maximum of ${MAX_IMPORT_ROWS} rows at a time.`,
        },
      ],
      rowCount,
    };
  }

  const errors: ImportRowError[] = [];
  const validRows: ParsedImportRow[] = [];
  const seenSkus = new Map<string, number>();
  const slugFields = new Map<
    string,
    {
      row: number;
      productName: string;
      category: string;
      imageReference: string;
      status: string;
    }
  >();

  const valueAt = (row: string[], header: CatalogueImportHeader): string => {
    const index = headerIndex.get(header);
    if (index === undefined) return "";
    return (row[index] ?? "").trim();
  };

  dataRows.forEach((cells, index) => {
    const rowNumber = index + 2;
    const rowErrors: ImportRowError[] = [];
    const addError = (field: string, message: string) => {
      rowErrors.push({ row: rowNumber, field, message });
    };

    if (cells.length > headers.length) {
      const extra = cells.slice(headers.length).some((cell) => cell.trim() !== "");
      if (extra) {
        addError("row", "Row has more columns than the header row.");
      }
    }

    const skuRaw = valueAt(cells, "sku");
    const sku = skuRaw.toUpperCase();
    if (!sku) {
      addError("sku", "SKU is required.");
    } else if (sku.length < 2 || sku.length > 64) {
      addError("sku", "SKU must be between 2 and 64 characters.");
    } else if (!/^[A-Z0-9][A-Z0-9._-]*$/.test(sku)) {
      addError(
        "sku",
        "SKU may contain letters, numbers, dots, dashes and underscores.",
      );
    }
    if (sku) {
      const firstRow = seenSkus.get(sku);
      if (firstRow !== undefined) {
        addError("sku", `Duplicate SKU in this file (first seen on row ${firstRow}).`);
      } else {
        seenSkus.set(sku, rowNumber);
      }
    }

    const productSlug = valueAt(cells, "product_slug");
    if (!productSlug) {
      addError("product_slug", "Product slug is required.");
    } else if (
      productSlug.length < 2 ||
      productSlug.length > 100 ||
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(productSlug)
    ) {
      addError(
        "product_slug",
        "Slug must be lowercase letters, numbers and single dashes.",
      );
    }

    const productName = valueAt(cells, "product_name");
    if (!productName) {
      addError("product_name", "Product name is required.");
    } else if (productName.length > 160) {
      addError("product_name", "Product name must be 160 characters or fewer.");
    }

    const category = valueAt(cells, "category");
    if (!category) {
      addError("category", "Category is required.");
    } else if (!PRODUCT_CATEGORY_IDS.includes(category as ProductCategoryId)) {
      addError(
        "category",
        `Unknown category. Allowed values: ${PRODUCT_CATEGORY_IDS.join(", ")}.`,
      );
    }

    const variantName = valueAt(cells, "variant_name");
    if (!variantName) {
      addError("variant_name", "Variant name is required.");
    } else if (variantName.length > 120) {
      addError("variant_name", "Variant name must be 120 characters or fewer.");
    }

    const colour = valueAt(cells, "colour") || null;
    if (colour && colour.length > 80) {
      addError("colour", "Colour must be 80 characters or fewer.");
    }
    const capacity = valueAt(cells, "capacity") || null;
    if (capacity && capacity.length > 80) {
      addError("capacity", "Capacity must be 80 characters or fewer.");
    }
    const modelNumber = valueAt(cells, "model_number") || null;
    if (modelNumber && modelNumber.length > 80) {
      addError("model_number", "Model number must be 80 characters or fewer.");
    }

    const mrpPaise = parsePriceField(valueAt(cells, "mrp"), "mrp", addError);
    const sellingPricePaise = parsePriceField(
      valueAt(cells, "selling_price"),
      "selling_price",
      addError,
    );

    const stockStatus = valueAt(cells, "stock_status");
    if (!stockStatus) {
      addError("stock_status", "Stock status is required.");
    } else if (!STOCK_STATUSES.includes(stockStatus as StockStatus)) {
      addError(
        "stock_status",
        `Unknown stock status. Allowed values: ${STOCK_STATUSES.join(", ")}.`,
      );
    }

    const stockQuantityRaw = valueAt(cells, "stock_quantity");
    let stockQuantity = 0;
    if (!stockQuantityRaw) {
      addError("stock_quantity", "Stock quantity is required.");
    } else if (!/^\d+$/.test(stockQuantityRaw)) {
      addError("stock_quantity", "Stock quantity must be a whole number of 0 or more.");
    } else {
      stockQuantity = Number(stockQuantityRaw);
      if (!Number.isSafeInteger(stockQuantity) || stockQuantity > 1000000) {
        addError("stock_quantity", "Stock quantity must be between 0 and 1000000.");
      }
    }

    const imageReference = valueAt(cells, "image_reference");
    if (!imageReference) {
      addError("image_reference", "Image reference is required.");
    } else if (!Object.prototype.hasOwnProperty.call(productMedia, imageReference)) {
      addError(
        "image_reference",
        "Choose a valid media reference. See the catalogue export for valid values.",
      );
    }

    const status = valueAt(cells, "status");
    if (!status) {
      addError("status", "Status is required.");
    } else if (!PRODUCT_STATUSES.includes(status as ProductStatus)) {
      addError(
        "status",
        `Unknown status. Allowed values: ${PRODUCT_STATUSES.join(", ")}.`,
      );
    }

    if (productSlug) {
      const first = slugFields.get(productSlug);
      if (!first) {
        slugFields.set(productSlug, {
          row: rowNumber,
          productName,
          category,
          imageReference,
          status,
        });
      } else {
        if (first.productName !== productName) {
          addError(
            "product_name",
            `Product name must match row ${first.row} for slug "${productSlug}".`,
          );
        }
        if (first.category !== category) {
          addError(
            "category",
            `Category must match row ${first.row} for slug "${productSlug}".`,
          );
        }
        if (first.imageReference !== imageReference) {
          addError(
            "image_reference",
            `Image reference must match row ${first.row} for slug "${productSlug}".`,
          );
        }
        if (first.status !== status) {
          addError(
            "status",
            `Status must match row ${first.row} for slug "${productSlug}".`,
          );
        }
      }
    }

    if (sku && /^[A-Z0-9][A-Z0-9._-]*$/.test(sku) && productSlug) {
      const existing = getExistingVariantBySku(sku, db);
      if (existing && existing.product_slug !== productSlug) {
        addError(
          "product_slug",
          `SKU "${sku}" already belongs to product "${existing.product_slug}".`,
        );
      }
    }

    if (rowErrors.length > 0) {
      for (const error of rowErrors) {
        errors.push({ ...error, ...(sku ? { sku } : {}) });
      }
      return;
    }

    validRows.push({
      rowNumber,
      sku,
      productSlug,
      productName,
      category: category as ProductCategoryId,
      variantName,
      colour,
      capacity,
      modelNumber,
      mrpPaise,
      sellingPricePaise,
      stockStatus: stockStatus as StockStatus,
      stockQuantity,
      imageReference: imageReference as ProductMediaKey,
      status: status as ProductStatus,
    });
  });

  if (errors.length > 0) {
    return { ok: false, errors, rowCount };
  }
  return { ok: true, rows: validRows, rowCount };
}

function formatPriceValue(paise: number | null): string {
  return paise === null ? "—" : formatPaise(paise);
}

function formatNullableString(value: string | null): string {
  return value ?? "—";
}

function productChanges(
  product: ExistingProductRow,
  row: ParsedImportRow,
): ImportPreviewChange[] {
  const changes: ImportPreviewChange[] = [];
  if (product.name !== row.productName) {
    changes.push({
      field: "product_name",
      label: "Product name",
      from: product.name,
      to: row.productName,
    });
  }
  if (product.category !== row.category) {
    changes.push({
      field: "category",
      label: "Category",
      from: product.category,
      to: row.category,
    });
  }
  if (product.media_key !== row.imageReference) {
    changes.push({
      field: "image_reference",
      label: "Image reference",
      from: product.media_key,
      to: row.imageReference,
    });
  }
  if (product.status !== row.status) {
    changes.push({
      field: "status",
      label: "Status",
      from: product.status,
      to: row.status,
    });
  }
  return changes;
}

function variantChanges(
  variant: ExistingVariantRow,
  row: ParsedImportRow,
): ImportPreviewChange[] {
  const changes: ImportPreviewChange[] = [];
  if (variant.name !== row.variantName) {
    changes.push({
      field: "variant_name",
      label: "Variant name",
      from: variant.name,
      to: row.variantName,
    });
  }
  if ((variant.colour ?? null) !== row.colour) {
    changes.push({
      field: "colour",
      label: "Colour",
      from: formatNullableString(variant.colour),
      to: formatNullableString(row.colour),
    });
  }
  if ((variant.capacity ?? null) !== row.capacity) {
    changes.push({
      field: "capacity",
      label: "Capacity",
      from: formatNullableString(variant.capacity),
      to: formatNullableString(row.capacity),
    });
  }
  if ((variant.model_number ?? null) !== row.modelNumber) {
    changes.push({
      field: "model_number",
      label: "Model number",
      from: formatNullableString(variant.model_number),
      to: formatNullableString(row.modelNumber),
    });
  }
  if (variant.mrp_paise !== row.mrpPaise) {
    changes.push({
      field: "mrp",
      label: "MRP",
      from: formatPriceValue(variant.mrp_paise),
      to: formatPriceValue(row.mrpPaise),
    });
  }
  if (variant.selling_price_paise !== row.sellingPricePaise) {
    changes.push({
      field: "selling_price",
      label: "Selling price",
      from: formatPriceValue(variant.selling_price_paise),
      to: formatPriceValue(row.sellingPricePaise),
    });
  }
  if (variant.stock_status !== row.stockStatus) {
    changes.push({
      field: "stock_status",
      label: "Stock status",
      from: variant.stock_status,
      to: row.stockStatus,
    });
  }
  if (variant.stock_quantity !== row.stockQuantity) {
    changes.push({
      field: "stock_quantity",
      label: "Stock quantity",
      from: String(variant.stock_quantity),
      to: String(row.stockQuantity),
    });
  }
  return changes;
}

export function buildImportPreviewRows(
  rows: readonly ParsedImportRow[],
  db: Database.Database = getDb(),
): { rows: ImportPreviewRow[]; summary: ImportPreviewSummary } {
  const previewRows: ImportPreviewRow[] = [];
  let creates = 0;
  let updates = 0;
  let unchanged = 0;

  for (const row of rows) {
    const existingProduct = getExistingProductBySlug(row.productSlug, db);
    const existingVariant = getExistingVariantBySku(row.sku, db);
    let action: ImportPreviewAction;
    let changes: ImportPreviewChange[] = [];

    if (!existingVariant) {
      action = "create";
      creates += 1;
    } else {
      changes = [
        ...(existingProduct ? productChanges(existingProduct, row) : []),
        ...variantChanges(existingVariant, row),
      ];
      if (changes.length > 0) {
        action = "update";
        updates += 1;
      } else {
        action = "no_change";
        unchanged += 1;
      }
    }

    previewRows.push({
      rowNumber: row.rowNumber,
      sku: row.sku,
      productSlug: row.productSlug,
      productName: row.productName,
      variantName: row.variantName,
      action,
      changes,
    });
  }

  return {
    rows: previewRows,
    summary: {
      total: rows.length,
      creates,
      updates,
      unchanged,
    },
  };
}

export type PreviewImportResult =
  | { ok: true; jobId: number; preview: ImportPreviewResponse }
  | { ok: false; jobId: number; error: string; errors: ImportRowError[] };

export function previewCatalogueCsv(
  input: { filename: string; text: string; now?: Date },
  db: Database.Database = getDb(),
): PreviewImportResult {
  const filename = input.filename.trim().slice(0, 255) || "catalogue.csv";
  const fileHash = createHash("sha256").update(input.text).digest("hex");
  const validation = validateCatalogueCsv(input.text, db);

  if (!validation.ok) {
    const jobId = recordImportJob(
      {
        filename,
        fileHash,
        status: "rejected",
        rowCount: validation.rowCount,
        summary: { errorCount: validation.errors.length },
      },
      db,
    );
    return {
      ok: false,
      jobId,
      error: "The CSV file has validation errors. No catalogue data was changed.",
      errors: validation.errors,
    };
  }

  const { rows: previewRows, summary } = buildImportPreviewRows(
    validation.rows,
    db,
  );
  const now = input.now ?? new Date();
  const expiresAt = new Date(
    now.getTime() + IMPORT_PREVIEW_TTL_MS,
  ).toISOString();
  const token = randomBytes(32).toString("hex");

  const jobId = db.transaction(() => {
    const id = recordImportJob(
      {
        filename,
        fileHash,
        status: "previewed",
        rowCount: validation.rowCount,
        summary: { ...summary },
      },
      db,
    );
    createImportPreview(
      {
        token,
        fileHash,
        payload: JSON.stringify({ jobId: id, rows: validation.rows }),
        expiresAt,
      },
      db,
    );
    return id;
  })();

  return {
    ok: true,
    jobId,
    preview: {
      token,
      expiresAt,
      filename,
      rowCount: validation.rowCount,
      summary,
      rows: previewRows,
    },
  };
}

export type ConfirmImportResult =
  | {
      ok: true;
      jobId: number;
      creates: number;
      updates: number;
      unchanged: number;
    }
  | {
      ok: false;
      code: "not_found" | "consumed" | "expired" | "conflict" | "server";
      error: string;
    };

class ImportConflictError extends Error {}

interface StoredPreviewPayload {
  jobId: number;
  rows: ParsedImportRow[];
}

function parseStoredPayload(raw: string): StoredPreviewPayload | null {
  try {
    const parsed = JSON.parse(raw) as Partial<StoredPreviewPayload>;
    if (
      typeof parsed.jobId !== "number" ||
      !Array.isArray(parsed.rows) ||
      parsed.rows.length === 0
    ) {
      return null;
    }
    return { jobId: parsed.jobId, rows: parsed.rows };
  } catch {
    return null;
  }
}

export function confirmCatalogueImport(
  token: string,
  db: Database.Database = getDb(),
  now: Date = new Date(),
): ConfirmImportResult {
  const preview = getImportPreview(token, db);
  if (!preview) {
    return {
      ok: false,
      code: "not_found",
      error: "Import preview not found. Upload the CSV file again.",
    };
  }
  if (preview.consumedAt) {
    return {
      ok: false,
      code: "consumed",
      error: "This import has already been applied.",
    };
  }
  if (new Date(preview.expiresAt).getTime() < now.getTime()) {
    return {
      ok: false,
      code: "expired",
      error: "This import preview has expired. Upload the CSV file again.",
    };
  }
  const payload = parseStoredPayload(preview.payload);
  if (!payload) {
    return {
      ok: false,
      code: "server",
      error: "The saved import preview is invalid. Upload the CSV file again.",
    };
  }

  let counts = { creates: 0, updates: 0, unchanged: 0 };

  try {
    const run = db.transaction(() => {
      // Pre-check ownership conflicts so a conflict never leaves partial writes.
      const existingBySku = new Map<string, ExistingVariantRow | null>();
      for (const row of payload.rows) {
        const existing = getExistingVariantBySku(row.sku, db);
        if (existing && existing.product_slug !== row.productSlug) {
          throw new ImportConflictError(
            `SKU "${row.sku}" now belongs to product "${existing.product_slug}".`,
          );
        }
        existingBySku.set(row.sku, existing);
      }

      const findProduct = db.prepare(
        "SELECT id, slug, name, category, media_key, status FROM products WHERE slug = ?",
      );
      const insertProduct = db.prepare(
        `INSERT INTO products
           (slug, name, category, short_description, description, media_key, badge, keywords, status)
         VALUES (?, ?, ?, '', '', ?, NULL, '[]', ?)`,
      );
      const updateProduct = db.prepare(
        `UPDATE products
            SET name = ?, category = ?, media_key = ?, status = ?,
                updated_at = datetime('now')
          WHERE id = ?`,
      );
      const insertVariant = db.prepare(
        `INSERT INTO variants
           (product_id, sku, name, colour, capacity, model_number, mrp_paise,
            selling_price_paise, stock_status, stock_quantity, active, position)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`,
      );
      const updateVariant = db.prepare(
        `UPDATE variants
            SET name = ?, colour = ?, capacity = ?, model_number = ?, mrp_paise = ?,
                selling_price_paise = ?, stock_status = ?, stock_quantity = ?,
                updated_at = datetime('now')
          WHERE id = ?`,
      );
      const nextPosition = db.prepare(
        "SELECT COALESCE(MAX(position), -1) + 1 AS position FROM variants WHERE product_id = ?",
      );

      const creates = { count: 0 };
      const updates = { count: 0 };
      const unchanged = { count: 0 };
      const rows = payload.rows;

      for (const row of rows) {
        let product = findProduct.get(row.productSlug) as
          | ExistingProductRow
          | undefined;
        const existingVariant = existingBySku.get(row.sku) ?? null;

        if (!existingVariant) {
          if (!product) {
            const info = insertProduct.run(
              row.productSlug,
              row.productName,
              row.category,
              row.imageReference,
              row.status,
            );
            product = {
              id: Number(info.lastInsertRowid),
              slug: row.productSlug,
              name: row.productName,
              category: row.category,
              media_key: row.imageReference,
              status: row.status,
            };
          } else if (productChanges(product, row).length > 0) {
            updateProduct.run(
              row.productName,
              row.category,
              row.imageReference,
              row.status,
              product.id,
            );
          }
          const position = (
            nextPosition.get(product.id) as { position: number }
          ).position;
          insertVariant.run(
            product.id,
            row.sku,
            row.variantName,
            row.colour,
            row.capacity,
            row.modelNumber,
            row.mrpPaise,
            row.sellingPricePaise,
            row.stockStatus,
            row.stockQuantity,
            position,
          );
          creates.count += 1;
          continue;
        }

        const changes = [
          ...(product ? productChanges(product, row) : []),
          ...variantChanges(existingVariant, row),
        ];
        if (changes.length === 0) {
          unchanged.count += 1;
          continue;
        }
        if (product && productChanges(product, row).length > 0) {
          updateProduct.run(
            row.productName,
            row.category,
            row.imageReference,
            row.status,
            product.id,
          );
        }
        updateVariant.run(
          row.variantName,
          row.colour,
          row.capacity,
          row.modelNumber,
          row.mrpPaise,
          row.sellingPricePaise,
          row.stockStatus,
          row.stockQuantity,
          existingVariant.id,
        );
        updates.count += 1;
      }

      markImportPreviewConsumed(token, now.toISOString(), db);
      updateImportJob(
        payload.jobId,
        {
          status: "applied",
          summary: {
            total: rows.length,
            creates: creates.count,
            updates: updates.count,
            unchanged: unchanged.count,
          },
          appliedAt: now.toISOString(),
        },
        db,
      );

      return {
        creates: creates.count,
        updates: updates.count,
        unchanged: unchanged.count,
      };
    });

    counts = run();
  } catch (error) {
    if (error instanceof ImportConflictError) {
      return { ok: false, code: "conflict", error: error.message };
    }
    return {
      ok: false,
      code: "server",
      error: "Could not apply the import. No catalogue data was changed.",
    };
  }

  return {
    ok: true,
    jobId: payload.jobId,
    creates: counts.creates,
    updates: counts.updates,
    unchanged: counts.unchanged,
  };
}

export function paiseToRupeeString(paise: number | null): string {
  if (paise === null) return "";
  const whole = Math.floor(paise / 100);
  const fraction = paise % 100;
  if (fraction === 0) return String(whole);
  return `${whole}.${String(fraction).padStart(2, "0")}`;
}

export function buildCatalogueTemplateCsv(): string {
  return withCsvBom(stringifyCsv([CATALOGUE_IMPORT_HEADERS]));
}

export function buildCatalogueExportCsv(
  db: Database.Database = getDb(),
): string {
  const products = db
    .prepare(
      "SELECT id, slug, name, category, media_key, status FROM products ORDER BY id ASC",
    )
    .all() as ExistingProductRow[];
  const variants = db
    .prepare(
      `SELECT id, product_id, sku, name, colour, capacity, model_number,
              mrp_paise, selling_price_paise, stock_status, stock_quantity
         FROM variants
        ORDER BY product_id ASC, position ASC, id ASC`,
    )
    .all() as {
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
  }[];
  const byProduct = new Map<number, typeof variants>();
  for (const variant of variants) {
    const list = byProduct.get(variant.product_id) ?? [];
    list.push(variant);
    byProduct.set(variant.product_id, list);
  }

  const rows: string[][] = [[...CATALOGUE_IMPORT_HEADERS]];
  for (const product of products) {
    for (const variant of byProduct.get(product.id) ?? []) {
      rows.push([
        variant.sku,
        product.slug,
        product.name,
        product.category,
        variant.name,
        variant.colour ?? "",
        variant.capacity ?? "",
        variant.model_number ?? "",
        paiseToRupeeString(variant.mrp_paise),
        paiseToRupeeString(variant.selling_price_paise),
        variant.stock_status,
        String(variant.stock_quantity),
        product.media_key,
        product.status,
      ]);
    }
  }
  return withCsvBom(stringifyCsv(rows));
}
