import { NextResponse } from "next/server";

import { jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import { getRequestSource } from "@/lib/commerce/request-source";
import { getAdminCredential } from "@/lib/commerce/env";
import { verifyAdminPassword } from "@/lib/commerce/auth/password";
import {
  checkSignInThrottle,
  clearSignInThrottle,
  recordFailedSignIn,
} from "@/lib/commerce/auth/throttle";
import {
  createAdminSession,
  setAdminSessionCookie,
} from "@/lib/commerce/auth/session";
import { writeAudit } from "@/lib/commerce/repositories/audit";

export async function POST(request: Request): Promise<Response> {
  const body = await readJsonBody(request);
  const password =
    body.ok &&
    typeof (body.data as { password?: unknown })?.password === "string"
      ? (body.data as { password: string }).password
      : "";

  const source = await getRequestSource();

  if (!getAdminCredential()) {
    writeAudit({
      actor: "admin",
      action: "admin.sign_in",
      entityType: "session",
      outcome: "failure",
      metadata: { reason: "missing_config" },
    });
    return jsonNoStore(
      { error: "Admin sign-in is not configured on this server." },
      503,
    );
  }

  const throttle = checkSignInThrottle(source);
  if (!throttle.allowed) {
    return NextResponse.json(
      {
        error: `Too many sign-in attempts. Try again in ${throttle.retryAfterSeconds} seconds.`,
      },
      {
        status: 429,
        headers: {
          "Cache-Control": "no-store",
          "Retry-After": String(throttle.retryAfterSeconds),
        },
      },
    );
  }

  const verification = verifyAdminPassword(password);
  if (!verification.ok) {
    const status = recordFailedSignIn(source);
    writeAudit({
      actor: "admin",
      action: "admin.sign_in",
      entityType: "session",
      outcome: "failure",
      metadata: { reason: verification.reason },
    });
    if (!status.allowed) {
      return NextResponse.json(
        {
          error: `Too many sign-in attempts. Try again in ${status.retryAfterSeconds} seconds.`,
        },
        {
          status: 429,
          headers: {
            "Cache-Control": "no-store",
            "Retry-After": String(status.retryAfterSeconds),
          },
        },
      );
    }
    // Generic error: never reveals whether an account or configuration exists.
    return jsonNoStore({ error: "Invalid sign-in credentials." }, 401);
  }

  clearSignInThrottle(source);
  const session = createAdminSession();
  await setAdminSessionCookie(session.token, session.expiresAt);
  writeAudit({
    actor: "admin",
    action: "admin.sign_in",
    entityType: "session",
    entityRef: String(session.expiresAt.toISOString()),
    outcome: "success",
  });
  return jsonNoStore({ ok: true });
}
