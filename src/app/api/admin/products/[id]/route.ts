import { guardAdminApi, jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import { saveProduct } from "@/lib/commerce/admin-catalogue";
import { getAdminProductById } from "@/lib/commerce/repositories/products";
import { writeAudit } from "@/lib/commerce/repositories/audit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return jsonNoStore({ error: "Invalid product id." }, 400);
  }
  const product = getAdminProductById(numericId);
  if (!product) return jsonNoStore({ error: "Product not found." }, 404);
  return jsonNoStore({ product });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const { id } = await context.params;
  const numericId = Number(id);
  if (!Number.isInteger(numericId)) {
    return jsonNoStore({ error: "Invalid product id." }, 400);
  }
  const body = await readJsonBody(request);
  if (!body.ok) return jsonNoStore({ error: "Invalid request body." }, 400);

  const result = saveProduct(body.data, numericId);
  if (!result.ok) {
    const status = result.error === "Product not found." ? 404 : 422;
    return jsonNoStore(
      { error: result.error, fieldErrors: result.fieldErrors },
      status,
    );
  }
  writeAudit({
    actor: "admin",
    action: "product.update",
    entityType: "product",
    entityRef: result.product.slug,
    outcome: "success",
    metadata: {
      status: result.product.status,
      variantCount: result.product.variants.length,
    },
  });
  return jsonNoStore({ product: result.product });
}
