import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderStatusForm } from "@/app/admin/(protected)/orders/[reference]/OrderStatusForm";
import { getOrderDetail } from "@/lib/commerce/repositories/orders";
import { formatPaise } from "@/lib/commerce/types";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const order = getOrderDetail(decodeURIComponent(reference));
  if (!order) notFound();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Order detail</p>
          <h1 className="mt-2 font-mono text-2xl font-semibold tracking-[0.03em]">
            {order.reference}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Created {order.createdAt} · Payment status:{" "}
            <span className="text-amber-200">Unpaid</span>
          </p>
        </div>
        <Link href="/admin/orders" className="btn btn-outline min-h-9 px-3 py-0 text-xs">
          ← All orders
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section className="border border-line/70 bg-surface/40 p-5">
          <h2 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
            Line snapshots
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-left text-sm">
              <thead className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">
                <tr className="border-b border-line/70">
                  <th className="pb-2 pr-3 font-medium">Product</th>
                  <th className="pb-2 pr-3 font-medium">Variant / SKU</th>
                  <th className="pb-2 pr-3 font-medium">Unit price</th>
                  <th className="pb-2 pr-3 font-medium">Qty</th>
                  <th className="pb-2 font-medium">Line total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line/50">
                {order.items.map((item) => (
                  <tr key={item.id} data-order-item={item.sku}>
                    <td className="py-2.5 pr-3 text-foreground">{item.productName}</td>
                    <td className="py-2.5 pr-3 font-mono text-[0.68rem] text-muted">
                      {item.variantName} · {item.sku}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-xs">{formatPaise(item.unitPricePaise)}</td>
                    <td className="py-2.5 pr-3 font-mono text-xs">{item.quantity}</td>
                    <td className="py-2.5 font-mono text-xs">{formatPaise(item.lineTotalPaise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 space-y-1.5 border-t border-line/70 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{formatPaise(order.subtotalPaise)}</span>
            </div>
            <div className="flex justify-between font-semibold">
              <span>Order total</span>
              <span>{formatPaise(order.totalPaise)}</span>
            </div>
            <p className="pt-1 text-xs text-muted">
              Snapshot captured at order creation — later catalogue price or name edits do not change this order.
            </p>
          </div>
        </section>

        <div className="space-y-6">
          <section className="border border-line/70 bg-surface/40 p-5">
            <h2 className="font-mono text-[0.72rem] font-medium uppercase tracking-[0.2em] text-accent-text">
              Customer &amp; delivery
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Name</dt>
                <dd className="mt-0.5 text-foreground">{order.customerName}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Mobile</dt>
                <dd className="mt-0.5 font-mono text-foreground">{order.customerMobile}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Email</dt>
                <dd className="mt-0.5 text-foreground">{order.customerEmail ?? "Not provided"}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Delivery address</dt>
                <dd className="mt-0.5 whitespace-pre-line text-foreground">{order.deliveryAddress}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Pincode</dt>
                <dd className="mt-0.5 font-mono text-foreground">{order.pincode}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Customer note</dt>
                <dd className="mt-0.5 text-foreground">{order.note ?? "Not provided"}</dd>
              </div>
              <div>
                <dt className="font-mono text-[0.64rem] uppercase tracking-[0.14em] text-muted">Consent recorded</dt>
                <dd className="mt-0.5 font-mono text-xs text-muted">{order.consentAt}</dd>
              </div>
            </dl>
          </section>

          <section className="border border-line/70 bg-surface/40 p-5">
            <OrderStatusForm reference={order.reference} currentStatus={order.status} />
          </section>
        </div>
      </div>
    </div>
  );
}
