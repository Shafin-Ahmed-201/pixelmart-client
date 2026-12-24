"use client";

// Purchases — the data half of /dashboard/buyer/orders: it fetches the order
// history and renders the table, skeleton, error and pager. The heading lives
// in the Server Component page, so it paints before this widget hydrates.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function BuyerOrders() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<{ orders: Order[]; totalPages: number }>(`/api/orders/me?page=${page}&limit=10`)
      .then((d) => {
        if (!alive) return;
        setOrders(d.orders);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page, reload]);

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;
  // `null` means "still fetching" — never flash the empty state before the first response.
  if (orders === null) return <TableSkeleton rows={6} columns={6} />;
  if (orders.length === 0)
    return <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">You have no orders yet.</p>;

  // Fragment, not a wrapper div — the page's `space-y-4` already stacks the
  // heading, the table and the pager.
  return (
    <>
      <TableWrap>
        <thead>
          <tr><Th>Order</Th><Th>Products</Th><Th>Coupon</Th><Th>Total</Th><Th>Status</Th><Th>Date</Th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t">
              <Td className="font-mono text-xs text-ink">#{o.id.slice(-6)}</Td>
              <Td>
                {o.items.map((i) => (
                  <Link key={i.productId} href={`/products/${i.productId}`} className="block text-sm font-semibold text-primary hover:underline">
                    {i.name} × {i.quantity}
                  </Link>
                ))}
              </Td>
              <Td className="font-mono text-xs">{o.couponCode || "—"}</Td>
              <Td className="font-mono text-xs text-ink">${o.finalAmount.toFixed(2)}</Td>
              <Td><StatusBadge status={o.status} /></Td>
              <Td className="font-mono text-xs">{new Date(o.createdAt).toLocaleDateString()}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}
