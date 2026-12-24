"use client";

// Payments — the data half: totals, transaction table and pager.
import { useEffect, useState } from "react";
import StatCard from "@/components/stat-card";
import { ErrorBox } from "@/components/status";
import { ListPageSkeleton } from "@/components/skeletons";
import { TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";

interface Payment {
  id: string;
  amount: number;
  commission: number;
  sellerEarnings: number;
  transactionId: string;
  validatedAt: string;
}

interface PaymentsResult {
  payments: Payment[];
  totalPages: number;
  totals: { amount: number; commission: number; sellerEarnings: number };
}

export default function AdminPayments() {
  const [data, setData] = useState<PaymentsResult | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<PaymentsResult>(`/api/payments?page=${page}&limit=10`)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page]);

  if (error) return <ErrorBox message={error} />;
  // The heading ships from the Server Component page — don't draw a fake one.
  if (!data) return <ListPageSkeleton heading={false} stats={3} columns={5} />;

  // Fragment, not a wrapper div — the page's `space-y-4` already stacks the
  // heading, the stats and the table.
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Total processed" value={`$${data.totals.amount.toFixed(2)}`} />
        <StatCard label="Platform commission (10%)" value={`$${data.totals.commission.toFixed(2)}`} />
        <StatCard label="Seller earnings (90%)" value={`$${data.totals.sellerEarnings.toFixed(2)}`} />
      </div>

      {data.payments.length === 0 ? (
        <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No verified payments yet.</p>
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr><Th>Transaction</Th><Th>Amount</Th><Th>Commission</Th><Th>Seller earned</Th><Th>Verified</Th></tr>
            </thead>
            <tbody>
              {data.payments.map((p) => (
                <tr key={p.id} className="border-t">
                  <Td className="font-mono text-xs text-ink">{p.transactionId || "—"}</Td>
                  <Td className="font-mono text-xs text-ink">${p.amount.toFixed(2)}</Td>
                  <Td className="font-mono text-xs">${p.commission.toFixed(2)}</Td>
                  <Td className="font-mono text-xs">${p.sellerEarnings.toFixed(2)}</Td>
                  <Td className="font-mono text-xs">{p.validatedAt ? new Date(p.validatedAt).toLocaleString() : "—"}</Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pager page={data.payments.length ? page : 1} totalPages={data.totalPages} onChange={setPage} />
        </>
      )}
    </>
  );
}
