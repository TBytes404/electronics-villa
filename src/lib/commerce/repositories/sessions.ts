import type Database from "better-sqlite3";

import { getDb } from "@/lib/commerce/db/connection";

interface SessionRow {
  id: number;
  token_hash: string;
  created_at: string;
  expires_at: string;
  revoked_at: string | null;
}

export interface SessionRecord {
  id: number;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

function toSession(row: SessionRow): SessionRecord {
  return {
    id: row.id,
    tokenHash: row.token_hash,
    createdAt: row.created_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

export function insertSession(
  tokenHash: string,
  createdAt: string,
  expiresAt: string,
  db: Database.Database = getDb(),
): void {
  db.prepare(
    "INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?, ?, ?)",
  ).run(tokenHash, createdAt, expiresAt);
}

export function findSessionByTokenHash(
  tokenHash: string,
  db: Database.Database = getDb(),
): SessionRecord | null {
  const row = db
    .prepare("SELECT * FROM admin_sessions WHERE token_hash = ?")
    .get(tokenHash) as SessionRow | undefined;
  return row ? toSession(row) : null;
}

export function revokeSessionByTokenHash(
  tokenHash: string,
  nowIso: string,
  db: Database.Database = getDb(),
): void {
  db.prepare(
    "UPDATE admin_sessions SET revoked_at = ? WHERE token_hash = ? AND revoked_at IS NULL",
  ).run(nowIso, tokenHash);
}

export function pruneExpiredSessions(
  nowIso: string,
  db: Database.Database = getDb(),
): void {
  db.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").run(nowIso);
}
