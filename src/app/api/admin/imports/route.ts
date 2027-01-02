import { guardAdminApi, jsonNoStore } from "@/lib/commerce/http";
import { listImportJobs } from "@/lib/commerce/repositories/imports";

export async function GET(): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  return jsonNoStore({ jobs: listImportJobs(50) });
}
