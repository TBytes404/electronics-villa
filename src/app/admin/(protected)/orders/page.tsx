import Link from "next/link";

import { listOrders } from "@/lib/commerce/repositories/orders";
import {
  ORDER_STATUSES,
  formatPaise,
  type OrderStatus,
} from "@/lib/commerce/types";

export const dynamic = "force-dynamic";

const statusLabels: Record<OrderStatus, string> = {
  new: "New",
  contacted: "Contacted",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  expired: "Expired",
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const params = await searchParams;
  const statusParam = params.status ?? "";
  const status = ORDER_STATUSES.includes(statusParam as OrderStatus)
    ? (statusParam as OrderStatus)
    : null;
  const query = params.q ?? "";
  const orders = listOrders({ status, query });

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Orders</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-[-0.02em]">
          Order requests
        </h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">
          Unpaid order requests, newest first. Follow up with the customer and
          update the showroom status; payment remains unpaid in this phase.
        </p>
      </div>

      <form method="get" className="flex flex-wrap items-end gap-3 border border-line/70 bg-surface/50 p-4 sm:p-5">
        <div className="min-w-[14rem] flex-1">
          <label htmlFor="order-search" className="mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
            Search reference or mobile
          </label>
          <input
            id="order-search"
            name="q"
            defaultValue={query}
            placeholder="EV-20270102-ABC123 or 98XXXXXXXX"
            className="min-h-9 w-full border border-line bg-background/70 px-2.5 py-1.5 text-sm text-foreground placeholder:text-muted focus:border-accent-soft"
          />
        </div>
        <div>
          <label htmlFor="order-status-filter" className="mb-1 block font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
            Status
          </label>
          <select
            id="order-status-filter"
            name="status"
            defaultValue={status ?? ""}
            className="min-h-9 border border-line bg-background/70 px-2.5 py-1.5 text-sm text-foreground focus:border-accent-soft"
          >
            <option value="">All statuses</option>
            {ORDER_STATUSES.map((item) => (
              <option key={item} value={item}>{statusLabels[item]}</option>
            ))}
          </select>
        </div>
        <button type="submit" className="btn btn-solid min-h-9 px-4 py-0 text-xs">
          Apply
        </button>
        {status || query ? (
          <Link href="/admin/orders" className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-muted underline decoration-line underline-offset-4 hover:text-foreground">
            Clear
          </Link>
        ) : null}
      </form>

      <div className="overflow-x-auto border border-line/70">
        <table className="w-full min-w-[900px] border-collapse text-left text-sm">
          <thead className="bg-surface/70 font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Reference</th>
              <th className="px-4 py-3 font-medium">Created</th>
              <th className="px-4 py-3 font-medium">Customer</th>
              <th className="px-4 py-3 font-medium">Mobile</th>
              <th className="px-4 py-3 font-medium">Pincode</th>
              <th className="px-4 py-3 font-medium">Items</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Payment</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line/60">
            {orders.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-sm text-muted">
                  No order requests match this view.
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.reference} data-order-row={order.reference}>
                  <td className="px-4 py-3 font-mono text-xs">
                    <Link href={`/admin/orders/${encodeURIComponent(order.reference)}`} className="text-foreground underline decoration-line underline-offset-4 hover:text-accent-text">
                      {order.reference}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-[0.68rem] text-muted">{order.createdAt}</td>
                  <td className="px-4 py-3 text-foreground">{order.customerName}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{order.customerMobile}</td>
                  <td className="px-4 py-3 font-mono text-xs text-muted">{order.pincode}</td>
                  <td className="px-4 py-3 text-muted">{order.itemCount}</td>
                  <td className="px-4 py-3 text-foreground">{formatPaise(order.totalPaise)}</td>
                  <td className="px-4 py-3">
                    <span className="border border-line px-2 py-0.5 font-mono text-[0.64rem] uppercase tracking-[0.14em] text-foreground">
                      {statusLabels[order.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[0.66rem] uppercase tracking-[0.12em] text-amber-200">
                    Unpaid
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
