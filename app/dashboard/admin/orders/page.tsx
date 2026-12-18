"use client";

// Orders — admin view only. Status cannot be changed manually (Stripe verifies payments).
import { useEffect, useState } from "react";
import { ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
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
  if (orders.length === 0 && !error) return <p className="text-muted-foreground">No orders found.</p>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Orders</h1>
        <select
          aria-label="Filter orders by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-9 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
        </select>
      </div>

      <p className="text-xs text-muted-foreground">
        Orders only become “paid” through Stripe verification — there is no manual override.
      </p>

      <TableWrap>
        <thead className="bg-muted/50">
          <tr><Th>Order</Th><Th>Buyer</Th><Th>Items</Th><Th>Coupon</Th><Th>Total</Th><Th>Status</Th><Th>Date</Th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t">
              <Td>#{o.id.slice(-6)}</Td>
              <Td>{o.buyerName || "Buyer"}</Td>
              <Td className="max-w-[220px]">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</Td>
              <Td>{o.couponCode || "—"}</Td>
              <Td>${o.finalAmount.toFixed(2)}</Td>
              <Td><StatusBadge status={o.status} /></Td>
              <Td>{new Date(o.createdAt).toLocaleDateString()}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
