"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ORDER_STATUSES, type OrderStatus } from "@/lib/commerce/types";

const statusLabels: Record<OrderStatus, string> = {
  new: "New",
  contacted: "Contacted",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  expired: "Expired",
};

export function OrderStatusForm({
  reference,
  currentStatus,
}: {
  reference: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setMessage(null);
    setSaving(true);
    try {
      const response = await fetch(
        `/api/admin/orders/${encodeURIComponent(reference)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        },
      );
      const data = (await response.json()) as {
        error?: string;
        order?: { status: OrderStatus };
      };
      if (!response.ok || !data.order) {
        setError(data.error ?? "Could not update order status.");
        return;
      }
      setMessage(`Status updated to ${statusLabels[data.order.status]} (payment remains unpaid).`);
      router.refresh();
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label htmlFor="order-status" className="block font-mono text-[0.66rem] uppercase tracking-[0.16em] text-muted">
        Follow-up status
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <select
          id="order-status"
          value={status}
          onChange={(event) => setStatus(event.target.value as OrderStatus)}
          className="min-h-9 border border-line bg-background/70 px-2.5 py-1.5 text-sm text-foreground focus:border-accent-soft"
        >
          {ORDER_STATUSES.map((item) => (
            <option key={item} value={item}>{statusLabels[item]}</option>
          ))}
        </select>
        <button type="submit" disabled={saving} className="btn btn-solid min-h-9 px-4 py-0 text-xs disabled:opacity-60">
          {saving ? "Updating…" : "Update status"}
        </button>
      </div>
      {message ? <p role="status" className="text-xs text-emerald-200">{message}</p> : null}
      {error ? <p role="alert" className="text-xs text-rose-200">{error}</p> : null}
    </form>
  );
}
