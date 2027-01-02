import { guardAdminApi, jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import { saveProduct } from "@/lib/commerce/admin-catalogue";
import { listAdminProducts } from "@/lib/commerce/repositories/products";
import { writeAudit } from "@/lib/commerce/repositories/audit";

export async function GET(): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  return jsonNoStore({ products: listAdminProducts() });
}

export async function POST(request: Request): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const body = await readJsonBody(request);
  if (!body.ok) return jsonNoStore({ error: "Invalid request body." }, 400);

  const result = saveProduct(body.data);
  if (!result.ok) {
    return jsonNoStore(
      { error: result.error, fieldErrors: result.fieldErrors },
      422,
    );
  }
  writeAudit({
    actor: "admin",
    action: "product.create",
    entityType: "product",
    entityRef: result.product.slug,
    outcome: "success",
    metadata: {
      status: result.product.status,
      variantCount: result.product.variants.length,
    },
  });
  return jsonNoStore({ product: result.product }, 201);
}
