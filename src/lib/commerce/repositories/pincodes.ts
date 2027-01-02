import type Database from "better-sqlite3";

import { getDb } from "@/lib/commerce/db/connection";
import type { PincodeRule, PincodeState } from "@/lib/commerce/types";

interface PincodeRow {
  pincode: string;
  state: PincodeState;
  note: string | null;
  updated_at: string;
}

function toRule(row: PincodeRow): PincodeRule {
  return {
    pincode: row.pincode,
    state: row.state,
    note: row.note,
    updatedAt: row.updated_at,
  };
}

export function listPincodes(db: Database.Database = getDb()): PincodeRule[] {
  const rows = db
    .prepare("SELECT * FROM pincodes ORDER BY pincode ASC")
    .all() as PincodeRow[];
  return rows.map(toRule);
}

export function getPincodeRule(
  pincode: string,
  db: Database.Database = getDb(),
): PincodeRule | null {
  const row = db
    .prepare("SELECT * FROM pincodes WHERE pincode = ?")
    .get(pincode) as PincodeRow | undefined;
  return row ? toRule(row) : null;
}

export function upsertPincode(
  pincode: string,
  state: PincodeState,
  note: string | null,
  db: Database.Database = getDb(),
): PincodeRule {
  db.prepare(
    `INSERT INTO pincodes (pincode, state, note)
     VALUES (?, ?, ?)
     ON CONFLICT(pincode) DO UPDATE SET
       state = excluded.state,
       note = excluded.note,
       updated_at = datetime('now')`,
  ).run(pincode, state, note);
  return getPincodeRule(pincode, db) as PincodeRule;
}

export function deletePincode(
  pincode: string,
  db: Database.Database = getDb(),
): boolean {
  const info = db.prepare("DELETE FROM pincodes WHERE pincode = ?").run(pincode);
  return info.changes > 0;
}
