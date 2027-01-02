import { jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import { priceCartLines, type CheckoutItemInput } from "@/lib/commerce/repositories/orders";

function parseItems(raw: unknown): CheckoutItemInput[] | null {
  if (!Array.isArray(raw)) return null;
  const items: CheckoutItemInput[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") return null;
    const candidate = entry as Record<string, unknown>;
    const variantId = candidate.variantId;
    const quantity = candidate.quantity;
    const expected = candidate.expectedUnitPricePaise;
    if (
      typeof variantId !== "number" ||
      !Number.isInteger(variantId) ||
      typeof quantity !== "number" ||
      !Number.isInteger(quantity)
    ) {
      return null;
    }
    items.push({
      variantId,
      quantity,
      expectedUnitPricePaise:
        typeof expected === "number" && Number.isInteger(expected)
          ? expected
          : null,
    });
  }
  return items;
}

export async function POST(request: Request): Promise<Response> {
  const body = await readJsonBody(request);
  if (!body.ok) return jsonNoStore({ error: "Invalid request body." }, 400);
  const data = body.data as { items?: unknown };
  const items = parseItems(data?.items);
  if (!items) return jsonNoStore({ error: "Invalid cart items." }, 400);

  const pricing = priceCartLines(items);
  if (!pricing.ok) {
    return jsonNoStore(
      { ok: false, error: pricing.error, issues: pricing.issues },
      409,
    );
  }
  return jsonNoStore({ ...pricing });
}
