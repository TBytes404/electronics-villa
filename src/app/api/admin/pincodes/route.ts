import { guardAdminApi, jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import {
  deletePincode,
  listPincodes,
  upsertPincode,
} from "@/lib/commerce/repositories/pincodes";
import { writeAudit } from "@/lib/commerce/repositories/audit";
import {
  flattenZodErrors,
  pincodeRuleSchema,
} from "@/lib/commerce/validation";

export async function GET(): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  return jsonNoStore({ pincodes: listPincodes() });
}

export async function POST(request: Request): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const body = await readJsonBody(request);
  if (!body.ok) return jsonNoStore({ error: "Invalid request body." }, 400);

  const parsed = pincodeRuleSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonNoStore(
      { error: "Invalid pincode rule.", fieldErrors: flattenZodErrors(parsed.error) },
      422,
    );
  }
  const rule = upsertPincode(
    parsed.data.pincode,
    parsed.data.state,
    parsed.data.note?.trim() || null,
  );
  writeAudit({
    actor: "admin",
    action: "pincode.save",
    entityType: "pincode",
    entityRef: rule.pincode,
    outcome: "success",
    metadata: { state: rule.state },
  });
  return jsonNoStore({ pincode: rule });
}

export async function DELETE(request: Request): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const url = new URL(request.url);
  const pincode = url.searchParams.get("pincode") ?? "";
  if (!/^[1-9][0-9]{5}$/.test(pincode)) {
    return jsonNoStore({ error: "Enter a valid six-digit Indian pincode." }, 422);
  }
  const removed = deletePincode(pincode);
  writeAudit({
    actor: "admin",
    action: "pincode.delete",
    entityType: "pincode",
    entityRef: pincode,
    outcome: removed ? "success" : "failure",
  });
  if (!removed) return jsonNoStore({ error: "Pincode rule not found." }, 404);
  return jsonNoStore({ ok: true });
}
