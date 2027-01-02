import { NextResponse } from "next/server";

import { getAdminCredential } from "@/lib/commerce/env";
import { getAdminSessionForApi } from "@/lib/commerce/auth/session";

export function jsonNoStore(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function readJsonBody(
  request: Request,
): Promise<{ ok: true; data: unknown } | { ok: false }> {
  try {
    const data: unknown = await request.json();
    return { ok: true, data };
  } catch {
    return { ok: false };
  }
}

export type AdminApiGuard =
  | { ok: true }
  | { ok: false; response: NextResponse };

/**
 * Server-side authentication boundary for every admin route handler.
 * Missing credential configuration fails closed with a configuration error.
 */
export async function guardAdminApi(): Promise<AdminApiGuard> {
  if (!getAdminCredential()) {
    return {
      ok: false,
      response: jsonNoStore(
        { error: "Admin access is not configured on this server." },
        503,
      ),
    };
  }
  const session = await getAdminSessionForApi();
  if (!session) {
    return {
      ok: false,
      response: jsonNoStore({ error: "Authentication required." }, 401),
    };
  }
  return { ok: true };
}
