"use client";

// My products — status, rejection reasons, delete.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import LinkButton from "@/components/ui/link-button";
import ConfirmModal from "@/components/ConfirmModal";
import { apiGet, apiDelete, errorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Delete confirmation dialog state.
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [busy, setBusy] = useState(false);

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

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiDelete(`/api/products/${deleting.id}`);
      toast.success("Product deleted");
      setDeleting(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">My products</h1>
          <p className="mt-1 text-sm text-body">Track approval status, sales, and Admin moderation feedback.</p>
        </div>
        <LinkButton href="/dashboard/seller/products/new">Add product</LinkButton>
      </div>

      {/* `null` means "still fetching" — never flash the empty state early. */}
      {products === null ? (
        <TableSkeleton rows={6} columns={6} />
      ) : products.length === 0 ? (
        <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">You haven&apos;t created any products yet.</p>
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr><Th>Product</Th><Th>Price</Th><Th>Sales</Th><Th>Rating</Th><Th>Status</Th><Th /></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t">
                  <Td>
                    <span className="font-semibold text-ink">{p.name}</span>
                    {p.status === "rejected" && p.rejectionReason && (
                      <span className="mt-1 block text-xs text-destructive">
                        Rejected: {p.rejectionReason}
                      </span>
                    )}
                  </Td>
                  <Td className="font-mono text-xs text-ink">${p.price.toFixed(2)}</Td>
                  <Td className="font-mono text-xs text-ink">{p.totalSales}</Td>
                  <Td className="font-mono text-xs">{p.averageRating?.toFixed(1) || "—"}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    <Button variant="destructive" size="sm" onClick={() => setDeleting(p)}>Delete</Button>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pager page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={deleting !== null}
        title="Delete this product?"
        message={`“${deleting?.name ?? ""}” will be permanently deleted. This cannot be undone.`}
        confirmText="Delete product"
        variant="danger"
        isLoading={busy}
        onConfirm={() => void remove()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
