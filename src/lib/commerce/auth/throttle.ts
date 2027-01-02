import type Database from "better-sqlite3";

import { getDb } from "@/lib/commerce/db/connection";

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

interface ThrottleRow {
  source: string;
  failed_count: number;
  locked_until: string | null;
  updated_at: string;
}

export interface ThrottleStatus {
  allowed: boolean;
  retryAfterSeconds: number;
}

function readRow(source: string, db: Database.Database): ThrottleRow | null {
  const row = db
    .prepare("SELECT * FROM admin_throttle WHERE source = ?")
    .get(source) as ThrottleRow | undefined;
  return row ?? null;
}

export function checkSignInThrottle(
  source: string,
  now = new Date(),
  db: Database.Database = getDb(),
): ThrottleStatus {
  const row = readRow(source, db);
  if (!row?.locked_until) return { allowed: true, retryAfterSeconds: 0 };
  const lockedUntil = Date.parse(row.locked_until);
  if (Number.isNaN(lockedUntil) || lockedUntil <= now.getTime()) {
    return { allowed: true, retryAfterSeconds: 0 };
  }
  return {
    allowed: false,
    retryAfterSeconds: Math.ceil((lockedUntil - now.getTime()) / 1000),
  };
}

export function recordFailedSignIn(
  source: string,
  now = new Date(),
  db: Database.Database = getDb(),
): ThrottleStatus {
  const existing = readRow(source, db);
  const lockExpired = Boolean(
    existing?.locked_until &&
      Date.parse(existing.locked_until) <= now.getTime(),
  );
  const failedCount =
    !existing || lockExpired ? 1 : existing.failed_count + 1;
  const lockedUntil =
    failedCount >= MAX_FAILED_ATTEMPTS
      ? new Date(now.getTime() + LOCKOUT_MS).toISOString()
      : null;

  db.prepare(
    `INSERT INTO admin_throttle (source, failed_count, locked_until, updated_at)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(source) DO UPDATE SET
       failed_count = excluded.failed_count,
       locked_until = excluded.locked_until,
       updated_at = excluded.updated_at`,
  ).run(source, failedCount, lockedUntil, now.toISOString());

  if (lockedUntil) {
    return checkSignInThrottle(source, now, db);
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

export function clearSignInThrottle(
  source: string,
  db: Database.Database = getDb(),
): void {
  db.prepare("DELETE FROM admin_throttle WHERE source = ?").run(source);
}
