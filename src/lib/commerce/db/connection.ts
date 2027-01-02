import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";

import { getDataDir } from "@/lib/commerce/env";
import { runMigrations } from "@/lib/commerce/db/migrations";

let dbInstance: Database.Database | null = null;
let dbKey: string | null = null;

export function openDatabase(filePath: string): Database.Database {
  if (filePath !== ":memory:") {
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
  }
  const db = new Database(filePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  return db;
}

export function getDb(): Database.Database {
  const filePath = path.join(getDataDir(), "electronics-villa.sqlite");
  if (dbInstance && dbKey === filePath) {
    return dbInstance;
  }
  if (dbInstance) {
    dbInstance.close();
  }
  const db = openDatabase(filePath);
  runMigrations(db);
  dbInstance = db;
  dbKey = filePath;
  return db;
}

export function closeDb(): void {
  if (dbInstance) {
    dbInstance.close();
  }
  dbInstance = null;
  dbKey = null;
}
