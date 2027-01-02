import path from "node:path";

export function getDataDir(): string {
  const raw = process.env.DATA_DIR?.trim();
  return raw
    ? path.resolve(/* turbopackIgnore: true */ process.cwd(), raw)
    : path.join(process.cwd(), "data");
}

export function getSessionLifetimeHours(): number {
  const parsed = Number(process.env.SESSION_LIFETIME_HOURS ?? "12");
  if (!Number.isFinite(parsed) || parsed <= 0) return 12;
  return Math.min(parsed, 72);
}

export type AdminCredential =
  | { mode: "hash"; hash: string }
  | { mode: "dev"; password: string };

/**
 * Read admin credential configuration. Production requires ADMIN_PASSWORD_HASH;
 * ADMIN_PASSWORD is accepted only outside production as a dev fallback.
 */
export function getAdminCredential(): AdminCredential | null {
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (hash) return { mode: "hash", hash };
  const devPassword = process.env.ADMIN_PASSWORD?.trim();
  if (devPassword && process.env.NODE_ENV !== "production") {
    return { mode: "dev", password: devPassword };
  }
  return null;
}
