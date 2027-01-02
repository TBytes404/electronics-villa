import { guardAdminApi, jsonNoStore } from "@/lib/commerce/http";
import { listOrders } from "@/lib/commerce/repositories/orders";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/commerce/types";

export async function GET(request: Request): Promise<Response> {
  const guard = await guardAdminApi();
  if (!guard.ok) return guard.response;
  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status");
  let status: OrderStatus | null = null;
  if (statusParam) {
    if (!ORDER_STATUSES.includes(statusParam as OrderStatus)) {
      return jsonNoStore({ error: "Unknown order status filter." }, 400);
    }
    status = statusParam as OrderStatus;
  }
  const query = url.searchParams.get("q");
  return jsonNoStore({ orders: listOrders({ status, query }) });
}
