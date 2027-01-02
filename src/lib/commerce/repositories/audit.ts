import type Database from "better-sqlite3";

import { getDb } from "@/lib/commerce/db/connection";
import type { AuditEntry } from "@/lib/commerce/types";

interface AuditRow {
  id: number;
  at: string;
  actor: string;
  action: string;
  entity_type: string;
  entity_ref: string | null;
  outcome: string;
  metadata: string | null;
}

export interface AuditInput {
  actor: string;
  action: string;
  entityType: string;
  entityRef?: string | null;
  outcome: "success" | "failure";
  metadata?: Record<string, unknown>;
}

/** Never pass secrets or full customer contact details in metadata. */
export function writeAudit(
  input: AuditInput,
  db: Database.Database = getDb(),
): void {
  db.prepare(
    `INSERT INTO audit_log (actor, action, entity_type, entity_ref, outcome, metadata)
     VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(
    input.actor,
    input.action,
    input.entityType,
    input.entityRef ?? null,
    input.outcome,
    input.metadata ? JSON.stringify(input.metadata) : null,
  );
}

export function listAuditEntries(
  limit = 100,
  db: Database.Database = getDb(),
): AuditEntry[] {
  const rows = db
    .prepare("SELECT * FROM audit_log ORDER BY id DESC LIMIT ?")
    .all(limit) as AuditRow[];
  return rows.map((row) => {
    let metadata: Record<string, unknown> | null = null;
    if (row.metadata) {
      try {
        metadata = JSON.parse(row.metadata) as Record<string, unknown>;
      } catch {
        metadata = null;
      }
    }
    return {
      id: row.id,
      at: row.at,
      actor: row.actor,
      action: row.action,
      entityType: row.entity_type,
      entityRef: row.entity_ref,
      outcome: row.outcome,
      metadata,
    };
  });
}
