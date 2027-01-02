import type Database from "better-sqlite3";

import { getDb } from "@/lib/commerce/db/connection";

export interface ImportJobRecord {
  id: number;
  filename: string;
  fileHash: string;
  status: "previewed" | "applied" | "rejected";
  rowCount: number;
  summary: Record<string, unknown> | null;
  createdAt: string;
  appliedAt: string | null;
}

interface ImportJobRow {
  id: number;
  filename: string;
  file_hash: string;
  status: "previewed" | "applied" | "rejected";
  row_count: number;
  summary: string | null;
  created_at: string;
  applied_at: string | null;
}

export function recordImportJob(
  input: {
    filename: string;
    fileHash: string;
    status: "previewed" | "applied" | "rejected";
    rowCount: number;
    summary?: Record<string, unknown>;
  },
  db: Database.Database = getDb(),
): number {
  const info = db
    .prepare(
      `INSERT INTO import_jobs (filename, file_hash, status, row_count, summary)
       VALUES (?, ?, ?, ?, ?)`,
    )
    .run(
      input.filename,
      input.fileHash,
      input.status,
      input.rowCount,
      input.summary ? JSON.stringify(input.summary) : null,
    );
  return Number(info.lastInsertRowid);
}

export function listImportJobs(
  limit = 50,
  db: Database.Database = getDb(),
): ImportJobRecord[] {
  const rows = db
    .prepare("SELECT * FROM import_jobs ORDER BY id DESC LIMIT ?")
    .all(limit) as ImportJobRow[];
  return rows.map((row) => {
    let summary: Record<string, unknown> | null = null;
    if (row.summary) {
      try {
        summary = JSON.parse(row.summary) as Record<string, unknown>;
      } catch {
        summary = null;
      }
    }
    return {
      id: row.id,
      filename: row.filename,
      fileHash: row.file_hash,
      status: row.status,
      rowCount: row.row_count,
      summary,
      createdAt: row.created_at,
      appliedAt: row.applied_at,
    };
  });
}

export function updateImportJob(
  id: number,
  input: {
    status: "previewed" | "applied" | "rejected";
    summary?: Record<string, unknown>;
    appliedAt?: string | null;
  },
  db: Database.Database = getDb(),
): void {
  db.prepare(
    `UPDATE import_jobs
        SET status = ?,
            summary = COALESCE(?, summary),
            applied_at = COALESCE(?, applied_at)
      WHERE id = ?`,
  ).run(
    input.status,
    input.summary ? JSON.stringify(input.summary) : null,
    input.appliedAt ?? null,
    id,
  );
}

export interface ImportPreviewRecord {
  token: string;
  fileHash: string;
  payload: string;
  expiresAt: string;
  consumedAt: string | null;
}

interface ImportPreviewRow {
  token: string;
  file_hash: string;
  payload: string;
  expires_at: string;
  consumed_at: string | null;
}

export function createImportPreview(
  input: {
    token: string;
    fileHash: string;
    payload: string;
    expiresAt: string;
  },
  db: Database.Database = getDb(),
): void {
  db.prepare(
    `INSERT INTO import_previews (token, file_hash, payload, expires_at)
     VALUES (?, ?, ?, ?)`,
  ).run(input.token, input.fileHash, input.payload, input.expiresAt);
}

export function getImportPreview(
  token: string,
  db: Database.Database = getDb(),
): ImportPreviewRecord | null {
  const row = db
    .prepare("SELECT * FROM import_previews WHERE token = ?")
    .get(token) as ImportPreviewRow | undefined;
  if (!row) return null;
  return {
    token: row.token,
    fileHash: row.file_hash,
    payload: row.payload,
    expiresAt: row.expires_at,
    consumedAt: row.consumed_at,
  };
}

export function markImportPreviewConsumed(
  token: string,
  consumedAt: string,
  db: Database.Database = getDb(),
): void {
  db.prepare(
    "UPDATE import_previews SET consumed_at = ? WHERE token = ? AND consumed_at IS NULL",
  ).run(consumedAt, token);
}
