"use client";

// Sales — paid orders containing my products, with the earnings split.
import { useEffect, useState } from "react";
import { Loading, ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { authClient } from "@/lib/auth-client";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

interface SellerOrders {
  orders: Order[];
  totalCount: number;
  currentPage: number;
  totalPages: number;
  earnings: { gross: number; commission: number; net: number };
}

export default function SellerSalesPage() {
  const [data, setData] = useState<SellerOrders | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const { data: session } = authClient.useSession();
  const myId = (session?.user as { id?: string } | undefined)?.id;

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<SellerOrders>(`/api/orders/seller?page=${page}&limit=10`)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page]);

  if (error) return <ErrorBox message={error} />;
  if (!data) return <Loading label="Loading sales…" />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">Sales</h1>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Gross (my items)</p>
          <p className="mt-1 text-2xl font-bold">${data.earnings.gross.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Platform fee (10%)</p>
          <p className="mt-1 text-2xl font-bold">-${data.earnings.commission.toFixed(2)}</p>
        </div>
        <div className="rounded-xl border bg-card p-4">
          <p className="text-sm text-muted-foreground">Net earnings (90%)</p>
          <p className="mt-1 text-2xl font-bold text-green-600">${data.earnings.net.toFixed(2)}</p>
        </div>
      </div>

      {data.orders.length === 0 ? (
        <p className="text-muted-foreground">No sales yet.</p>
      ) : (
        <>
          <TableWrap>
            <thead className="bg-muted/50">
              <tr><Th>Order</Th><Th>Buyer</Th><Th>My items</Th><Th>My total</Th><Th>Status</Th><Th>Date</Th></tr>
            </thead>
            <tbody>
              {data.orders.map((o) => {
                const mine = o.items.filter((i) => i.sellerId === myId);
                const myTotal = mine.reduce((s, i) => s + i.lineTotal, 0);
                return (
                  <tr key={o.id} className="border-t">
                    <Td>#{o.id.slice(-6)}</Td>
                    <Td>{o.buyerName || "Buyer"}</Td>
                    <Td>{mine.map((i) => i.name).join(", ")}</Td>
                    <Td>${myTotal.toFixed(2)}</Td>
                    <Td><StatusBadge status={o.status} /></Td>
                    <Td>{new Date(o.createdAt).toLocaleDateString()}</Td>
                  </tr>
                );
              })}
            </tbody>
          </TableWrap>
          <Pager page={data.currentPage} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
