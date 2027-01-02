import { guardAdminApi, jsonNoStore } from "@/lib/commerce/http";
import { listAuditEntries } from "@/lib/commerce/repositories/audit";

export async function GET(): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  return jsonNoStore({ entries: listAuditEntries(200) });
}
