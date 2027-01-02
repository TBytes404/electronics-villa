import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

import { getAdminCredential } from "@/lib/commerce/env";

const KEY_LENGTH = 64;

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const derived = scryptSync(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("hex")}$${derived.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split("$");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  try {
    const salt = Buffer.from(saltHex, "hex");
    const expected = Buffer.from(hashHex, "hex");
    if (expected.length === 0) return false;
    const actual = scryptSync(password, salt, expected.length);
    return timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export type AdminVerification =
  | { ok: true }
  | { ok: false; reason: "missing_config" | "invalid" };

/**
 * Verify a submitted admin password against the configured credential.
 * Never logs or echoes the configured secret.
 */
export function verifyAdminPassword(password: string): AdminVerification {
  const credential = getAdminCredential();
  if (!credential) return { ok: false, reason: "missing_config" };

  if (credential.mode === "hash") {
    if (!credential.hash.startsWith("scrypt$")) {
      return { ok: false, reason: "missing_config" };
    }
    return verifyPassword(password, credential.hash)
      ? { ok: true }
      : { ok: false, reason: "invalid" };
  }

  const expected = createHash("sha256").update(credential.password).digest();
  const actual = createHash("sha256").update(password).digest();
  return timingSafeEqual(expected, actual)
    ? { ok: true }
    : { ok: false, reason: "invalid" };
}
