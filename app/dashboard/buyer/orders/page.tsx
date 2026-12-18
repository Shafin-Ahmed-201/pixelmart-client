"use client";

// Purchases — order history with the digital products the buyer owns.
import Link from "next/link";
import { useEffect, useState } from "react";
import { ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

export default function BuyerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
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
  if (orders.length === 0 && !error) return <p className="text-muted-foreground">You have no orders yet.</p>;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">My purchases</h1>
      <TableWrap>
        <thead className="bg-muted/50">
          <tr><Th>Order</Th><Th>Products</Th><Th>Coupon</Th><Th>Total</Th><Th>Status</Th><Th>Date</Th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id} className="border-t">
              <Td>#{o.id.slice(-6)}</Td>
              <Td>
                {o.items.map((i) => (
                  <Link key={i.productId} href={`/products/${i.productId}`} className="block text-primary hover:underline">
                    {i.name} × {i.quantity}
                  </Link>
                ))}
              </Td>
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
