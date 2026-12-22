"use client";

// Orders — admin view only. Status cannot be changed manually (Stripe verifies payments).
import { useEffect, useState } from "react";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    let alive = true;
    setError("");
    const q = new URLSearchParams({ page: String(page), limit: "10" });
    if (statusFilter) q.set("status", statusFilter);
    apiGet<{ orders: Order[]; totalPages: number }>(`/api/orders?${q}`)
      .then((d) => {
        if (!alive) return;
        setOrders(d.orders);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page, statusFilter]);

  if (error) return <ErrorBox message={error} />;
  // `null` means "still fetching" — never show the empty state before the first response.
  if (orders === null) return <TableSkeleton rows={6} columns={7} />;
  if (orders.length === 0)
    return <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No orders found.</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">Orders</h1>
          <p className="mt-1 text-sm text-body">Every order placed on PixelMart.</p>
        </div>
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-9 rounded-md border border-line bg-card px-3 text-sm text-ink"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <p className="text-xs text-body">
        Orders only become “paid” through Stripe verification — there is no manual override.
      </p>

      <TableWrap>
        <thead>
          <tr><Th>Order</Th><Th>Buyer</Th><Th>Items</Th><Th>Coupon</Th><Th>Total</Th><Th>Status</Th><Th>Date</Th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t">
              <Td className="font-mono text-xs text-ink">#{o.id.slice(-6)}</Td>
              <Td>{o.buyerName || "Buyer"}</Td>
              <Td className="max-w-[220px]">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</Td>
              <Td className="font-mono text-xs">{o.couponCode || "—"}</Td>
              <Td className="font-mono text-xs text-ink">${o.finalAmount.toFixed(2)}</Td>
              <Td><StatusBadge status={o.status} /></Td>
              <Td className="font-mono text-xs">{new Date(o.createdAt).toLocaleDateString()}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
