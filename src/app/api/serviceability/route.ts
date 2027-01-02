import { jsonNoStore } from "@/lib/commerce/http";
import { lookupPincode } from "@/lib/commerce/pincode";

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const raw = url.searchParams.get("pincode") ?? "";
  const result = lookupPincode(raw);
  if (!result.ok) {
    return jsonNoStore({ ok: false, error: result.error }, 400);
  }
  return jsonNoStore({ ...result });
}
