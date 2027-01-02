import { confirmCatalogueImport } from "@/lib/commerce/catalogue-import";
import { guardAdminApi, jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import { writeAudit } from "@/lib/commerce/repositories/audit";

export async function POST(request: Request): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const body = await readJsonBody(request);
  const token =
    body.ok && typeof (body.data as { token?: unknown })?.token === "string"
      ? (body.data as { token: string }).token
      : "";
  if (!token) {
    return jsonNoStore({ error: "Import token is required." }, 422);
  }

  const result = confirmCatalogueImport(token);
  if (!result.ok) {
    const status =
      result.code === "not_found"
        ? 404
        : result.code === "expired"
          ? 410
          : result.code === "conflict" || result.code === "consumed"
            ? 409
            : 500;
    writeAudit({
      actor: "admin",
      action: "import.confirm",
      entityType: "import",
      outcome: "failure",
      metadata: { reason: result.code },
    });
    return jsonNoStore({ error: result.error, code: result.code }, status);
  }

  writeAudit({
    actor: "admin",
    action: "import.confirm",
    entityType: "import",
    entityRef: String(result.jobId),
    outcome: "success",
    metadata: {
      creates: result.creates,
      updates: result.updates,
      unchanged: result.unchanged,
    },
  });
  return jsonNoStore({
    ok: true,
    jobId: result.jobId,
    creates: result.creates,
    updates: result.updates,
    unchanged: result.unchanged,
  });
}
