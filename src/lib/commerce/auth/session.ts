import { createHash, randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { getSessionLifetimeHours } from "@/lib/commerce/env";
import {
  findSessionByTokenHash,
  insertSession,
  pruneExpiredSessions,
  revokeSessionByTokenHash,
  type SessionRecord,
} from "@/lib/commerce/repositories/sessions";

export const ADMIN_SESSION_COOKIE = "ev_admin_session";

export function generateSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function hashSessionToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export interface CreatedSession {
  token: string;
  expiresAt: Date;
}

export function createAdminSession(
  now = new Date(),
  lifetimeHours = getSessionLifetimeHours(),
): CreatedSession {
  const token = generateSessionToken();
  const expiresAt = new Date(now.getTime() + lifetimeHours * 60 * 60 * 1000);
  insertSession(
    hashSessionToken(token),
    now.toISOString(),
    expiresAt.toISOString(),
  );
  pruneExpiredSessions(now.toISOString());
  return { token, expiresAt };
}

export function validateSessionToken(
  token: string | undefined | null,
  now = new Date(),
): SessionRecord | null {
  if (!token) return null;
  const session = findSessionByTokenHash(hashSessionToken(token));
  if (!session) return null;
  if (session.revokedAt) return null;
  if (Date.parse(session.expiresAt) <= now.getTime()) return null;
  return session;
}

export function revokeSessionToken(token: string, now = new Date()): void {
  revokeSessionByTokenHash(hashSessionToken(token), now.toISOString());
}

export async function setAdminSessionCookie(
  token: string,
  expiresAt: Date,
): Promise<void> {
  const store = await cookies();
  const headerStore = await headers();
  const host = headerStore.get("host") ?? "";
  const isLocalhost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host);
  store.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: !isLocalhost,
    path: "/",
    expires: expiresAt,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_SESSION_COOKIE);
}

export async function getAdminSession(): Promise<SessionRecord | null> {
  const store = await cookies();
  return validateSessionToken(store.get(ADMIN_SESSION_COOKIE)?.value);
}

/** Route-handler/API guard. Returns null when unauthenticated. */
export async function getAdminSessionForApi(): Promise<SessionRecord | null> {
  return getAdminSession();
}

export async function requireAdminPage(): Promise<SessionRecord> {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }
  return session;
}
