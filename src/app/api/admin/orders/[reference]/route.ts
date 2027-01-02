import { guardAdminApi, jsonNoStore, readJsonBody } from "@/lib/commerce/http";
import {
  getOrderDetail,
  updateOrderStatus,
} from "@/lib/commerce/repositories/orders";
import { writeAudit } from "@/lib/commerce/repositories/audit";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/commerce/types";

export async function GET(
  _request: Request,
  context: { params: Promise<{ reference: string }> },
): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const { reference } = await context.params;
  const order = getOrderDetail(reference);
  if (!order) return jsonNoStore({ error: "Order not found." }, 404);
  return jsonNoStore({ order });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ reference: string }> },
): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const { reference } = await context.params;
  const body = await readJsonBody(request);
  const status =
    body.ok && typeof (body.data as { status?: unknown })?.status === "string"
      ? (body.data as { status: string }).status
      : "";
  if (!ORDER_STATUSES.includes(status as OrderStatus)) {
    return jsonNoStore({ error: "Unknown order status." }, 422);
  }
  const existing = getOrderDetail(reference);
  if (!existing) return jsonNoStore({ error: "Order not found." }, 404);

  const updated = updateOrderStatus(reference, status as OrderStatus);
  if (!updated) return jsonNoStore({ error: "Order not found." }, 404);
  writeAudit({
    actor: "admin",
    action: "order.status",
    entityType: "order",
    entityRef: reference,
    outcome: "success",
    metadata: { from: existing.status, to: updated.status },
  });
  return jsonNoStore({ order: updated });
}
