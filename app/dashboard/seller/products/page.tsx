"use client";

// My products — status, rejection reasons, delete.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import LinkButton from "@/components/ui/link-button";
import { apiGet, apiDelete, errorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<{ products: Product[]; totalPages: number }>(`/api/products/mine?page=${page}&limit=10`)
      .then((d) => {
        if (!alive) return;
        setProducts(d.products);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page, reload]);

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;
    try {
      await apiDelete(`/api/products/${id}`);
      toast.success("Product deleted");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">My products</h1>
        <LinkButton href="/dashboard/seller/products/new">Add product</LinkButton>
      </div>

      {products.length === 0 ? (
        <p className="text-muted-foreground">You haven&apos;t created any products yet.</p>
      ) : (
        <>
          <TableWrap>
            <thead className="bg-muted/50">
              <tr><Th>Product</Th><Th>Price</Th><Th>Sales</Th><Th>Rating</Th><Th>Status</Th><Th /></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t">
                  <Td>
                    <span className="font-medium">{p.name}</span>
                    {p.status === "rejected" && p.rejectionReason && (
                      <span className="mt-1 block text-xs text-destructive">
                        Rejected: {p.rejectionReason}
                      </span>
                    )}
                  </Td>
                  <Td>${p.price.toFixed(2)}</Td>
                  <Td>{p.totalSales}</Td>
                  <Td>{p.averageRating?.toFixed(1) || "—"}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    <Button variant="destructive" size="sm" onClick={() => remove(p.id)}>Delete</Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pager page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}
    </div>
  );
}
