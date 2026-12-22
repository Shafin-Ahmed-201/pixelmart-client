"use client";

// Sales — paid orders containing my products, with the earnings split.
import { useEffect, useState } from "react";
import { ErrorBox } from "@/components/status";
import { ListPageSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { authClient } from "@/lib/auth-client";
import { apiGet } from "@/lib/api";
import type { Order } from "@/lib/types";

interface SellerOrders {
  orders: Order[];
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
  if (!data) return <ListPageSkeleton stats={3} columns={6} />;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Sales</h1>
        <p className="mt-1 text-sm text-body">Paid orders containing your items, with the earnings split.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-line bg-card p-6">
          <p className="text-xs font-semibold text-body">Gross (my items)</p>
          <p className="mt-3 font-mono text-2xl font-bold text-ink">${data.earnings.gross.toFixed(2)}</p>
        </div>
        <div className="rounded-lg border border-line bg-card p-6">
          <p className="text-xs font-semibold text-body">Platform fee (10%)</p>
          <p className="mt-3 font-mono text-2xl font-bold text-ink">-${data.earnings.commission.toFixed(2)}</p>
        </div>
        <div className="rounded-lg border border-line bg-card p-6">
          <p className="text-xs font-semibold text-body">Net earnings (90%)</p>
          <p className="mt-3 font-mono text-2xl font-bold text-primary">${data.earnings.net.toFixed(2)}</p>
        </div>
      </div>

      {data.orders.length === 0 ? (
        <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No sales yet.</p>
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr><Th>Order</Th><Th>Buyer</Th><Th>My items</Th><Th>My total</Th><Th>Status</Th><Th>Date</Th></tr>
            </thead>
            <tbody>
              {data.orders.map((o) => {
                const mine = o.items.filter((i) => i.sellerId === myId);
                const myTotal = mine.reduce((s, i) => s + i.lineTotal, 0);
                return (
                  <tr key={o.id} className="border-t">
                    <Td className="font-mono text-xs text-ink">#{o.id.slice(-6)}</Td>
                    <Td>{o.buyerName || "Buyer"}</Td>
                    <Td>{mine.map((i) => i.name).join(", ")}</Td>
                    <Td className="font-mono text-xs text-ink">${myTotal.toFixed(2)}</Td>
                    <Td><StatusBadge status={o.status} /></Td>
                    <Td className="font-mono text-xs">{new Date(o.createdAt).toLocaleDateString()}</Td>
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
