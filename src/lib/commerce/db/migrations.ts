import type Database from "better-sqlite3";

import { seedCatalogue } from "@/lib/commerce/seed";

export interface Migration {
  id: number;
  name: string;
  up: (db: Database.Database) => void;
}

const migrations: readonly Migration[] = [
  {
    id: 1,
    name: "initial_schema",
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS products (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          slug TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          category TEXT NOT NULL,
          short_description TEXT NOT NULL DEFAULT '',
          description TEXT NOT NULL DEFAULT '',
          media_key TEXT NOT NULL DEFAULT '',
          badge TEXT,
          keywords TEXT NOT NULL DEFAULT '[]',
          status TEXT NOT NULL DEFAULT 'draft'
            CHECK (status IN ('draft', 'published', 'archived')),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS variants (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
          sku TEXT NOT NULL UNIQUE,
          name TEXT NOT NULL,
          colour TEXT,
          capacity TEXT,
          model_number TEXT,
          mrp_paise INTEGER CHECK (mrp_paise IS NULL OR mrp_paise >= 0),
          selling_price_paise INTEGER
            CHECK (selling_price_paise IS NULL OR selling_price_paise >= 0),
          stock_status TEXT NOT NULL DEFAULT 'out_of_stock'
            CHECK (stock_status IN ('in_stock', 'out_of_stock')),
          stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
          active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
          position INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );
        CREATE INDEX IF NOT EXISTS idx_variants_product ON variants(product_id);

        CREATE TABLE IF NOT EXISTS pincodes (
          pincode TEXT PRIMARY KEY
            CHECK (pincode GLOB '[0-9][0-9][0-9][0-9][0-9][0-9]'),
          state TEXT NOT NULL
            CHECK (state IN ('serviceable', 'blocked', 'manual')),
          note TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS orders (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          reference TEXT NOT NULL UNIQUE,
          status TEXT NOT NULL DEFAULT 'new'
            CHECK (status IN ('new', 'contacted', 'confirmed', 'cancelled', 'expired')),
          payment_status TEXT NOT NULL DEFAULT 'unpaid'
            CHECK (payment_status = 'unpaid'),
          customer_name TEXT NOT NULL,
          customer_mobile TEXT NOT NULL,
          customer_email TEXT,
          delivery_address TEXT NOT NULL,
          pincode TEXT NOT NULL,
          note TEXT,
          consent_at TEXT NOT NULL,
          subtotal_paise INTEGER NOT NULL CHECK (subtotal_paise >= 0),
          total_paise INTEGER NOT NULL CHECK (total_paise >= 0),
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS order_items (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
          product_id INTEGER,
          variant_id INTEGER,
          product_name TEXT NOT NULL,
          product_slug TEXT NOT NULL,
          variant_name TEXT NOT NULL,
          sku TEXT NOT NULL,
          unit_price_paise INTEGER NOT NULL CHECK (unit_price_paise >= 0),
          quantity INTEGER NOT NULL CHECK (quantity > 0),
          line_total_paise INTEGER NOT NULL CHECK (line_total_paise >= 0)
        );
        CREATE INDEX IF NOT EXISTS idx_order_items_order ON order_items(order_id);

        CREATE TABLE IF NOT EXISTS admin_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          token_hash TEXT NOT NULL UNIQUE,
          created_at TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          revoked_at TEXT
        );

        CREATE TABLE IF NOT EXISTS admin_throttle (
          source TEXT PRIMARY KEY,
          failed_count INTEGER NOT NULL DEFAULT 0,
          locked_until TEXT,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS audit_log (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          at TEXT NOT NULL DEFAULT (datetime('now')),
          actor TEXT NOT NULL,
          action TEXT NOT NULL,
          entity_type TEXT NOT NULL,
          entity_ref TEXT,
          outcome TEXT NOT NULL,
          metadata TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_audit_at ON audit_log(at DESC);

        CREATE TABLE IF NOT EXISTS import_jobs (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          filename TEXT NOT NULL,
          file_hash TEXT NOT NULL,
          status TEXT NOT NULL
            CHECK (status IN ('previewed', 'applied', 'rejected')),
          row_count INTEGER NOT NULL DEFAULT 0,
          summary TEXT,
          created_at TEXT NOT NULL DEFAULT (datetime('now')),
          applied_at TEXT
        );

        CREATE TABLE IF NOT EXISTS import_previews (
          token TEXT PRIMARY KEY,
          file_hash TEXT NOT NULL,
          payload TEXT NOT NULL,
          expires_at TEXT NOT NULL,
          consumed_at TEXT
        );
      `);
    },
  },
  {
    id: 2,
    name: "seed_catalogue",
    up: (db) => {
      seedCatalogue(db);
    },
  },
];

export function runMigrations(db: Database.Database): string[] {
  db.exec(
    `CREATE TABLE IF NOT EXISTS _migrations (
       id INTEGER PRIMARY KEY,
       name TEXT NOT NULL,
       applied_at TEXT NOT NULL DEFAULT (datetime('now'))
     )`,
  );
  const appliedRows = db
    .prepare("SELECT id FROM _migrations")
    .all() as { id: number }[];
  const applied = new Set(appliedRows.map((row) => row.id));
  const newlyApplied: string[] = [];

  for (const migration of migrations) {
    if (applied.has(migration.id)) continue;
    const run = db.transaction(() => {
      migration.up(db);
      db.prepare("INSERT INTO _migrations (id, name) VALUES (?, ?)").run(
        migration.id,
        migration.name,
      );
    });
    run();
    newlyApplied.push(migration.name);
  }
  return newlyApplied;
}
