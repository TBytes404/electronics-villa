import { cookies } from "next/headers";

import { jsonNoStore } from "@/lib/commerce/http";
import {
  ADMIN_SESSION_COOKIE,
  clearAdminSessionCookie,
  revokeSessionToken,
} from "@/lib/commerce/auth/session";
import { writeAudit } from "@/lib/commerce/repositories/audit";

export async function POST(): Promise<Response> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (token) {
    revokeSessionToken(token);
    writeAudit({
      actor: "admin",
      action: "admin.sign_out",
      entityType: "session",
      outcome: "success",
    });
  }
  await clearAdminSessionCookie();
  return jsonNoStore({ ok: true });
}
