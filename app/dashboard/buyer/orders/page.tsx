"use client";

// Purchases — order history with the digital products the buyer owns.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function BuyerOrdersPage() {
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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">My purchases</h1>
        <p className="mt-1 text-sm text-body">Complete order history, payment verification, and instant download links</p>
      </div>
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
    </div>
  );
}
