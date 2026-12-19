"use client";

// Products — moderate: approve / reject (reason required) / feature / delete.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiGet, apiPatch, apiDelete, errorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [reasons, setReasons] = useState<Record<string, string>>({});

  useEffect(() => {
    let alive = true;
    setError("");
    const q = new URLSearchParams({ page: String(page), limit: "10" });
    if (statusFilter) q.set("status", statusFilter);
    // Admin endpoint returns every status (public /api/products is approved-only).
    apiGet<{ products: Product[]; totalPages: number }>(`/api/products/admin?${q}`)
      .then((d) => {
        if (!alive) return;
        setProducts(d.products);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page, reload, statusFilter]);

  async function decide(id: string, status: "approved" | "rejected") {
    if (status === "rejected" && !reasons[id]?.trim()) {
      return toast.error("A rejection reason is required");
    }
    try {
      await apiPatch(`/api/products/${id}`, {
        status,
        rejectionReason: status === "rejected" ? reasons[id] || "" : "",
      });
      toast.success(status === "approved" ? "Product approved" : "Product rejected");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e)); // "A rejection reason is required"
    }
  }

  async function toggleFeatured(p: Product) {
    try {
      await apiPatch(`/api/products/${p.id}`, { featured: !p.featured });
      toast.success(p.featured ? "Removed from featured" : "Marked as featured");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  // Archive = suspend: the product disappears from the public catalog until restored.
  async function archive(p: Product) {
    const restoring = p.status === "suspended";
    if (!restoring && !confirm("Archive this product?")) return;
    try {
      await apiPatch(`/api/products/${p.id}`, { status: restoring ? "approved" : "suspended" });
      toast.success(restoring ? "Product restored" : "Product archived");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-ink">Product Moderation Queue</h1>
          <p className="mt-1 text-sm text-body">Review seller submissions, approve live listings, or reject with a required reason</p>
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="h-9 rounded-md border border-line bg-card px-3 text-sm text-ink"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="suspended">Suspended</option>
        </select>
      </div>

      {products.length === 0 ? (
        <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No products found.</p>
      ) : (
        <>
          <TableWrap>
            <thead>
              <tr><Th>Product</Th><Th>Price</Th><Th>Sales</Th><Th>Status</Th><Th>Actions</Th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-t">
                  <Td>
                    <span className="font-semibold text-ink">{p.name}</span>
                    <span className="block text-xs text-body">{p.category} · {p.fileType}</span>
                    {p.status === "rejected" && p.rejectionReason && (
                      <span className="mt-1 block text-xs text-destructive">Reason: {p.rejectionReason}</span>
                    )}
                  </Td>
                  <Td className="font-mono text-xs text-ink">${p.price.toFixed(2)}</Td>
                  <Td className="font-mono text-xs text-ink">{p.totalSales}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td>
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {p.status !== "approved" && (
                          <Button size="sm" onClick={() => decide(p.id, "approved")}>Approve</Button>
                        )}
                        {p.status !== "rejected" && (
                          <Button size="sm" variant="destructive" onClick={() => decide(p.id, "rejected")}>
                            Reject
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => toggleFeatured(p)}>
                          {p.featured ? "Unfeature" : "Feature"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => archive(p)}>
                          {p.status === "suspended" ? "Restore" : "Archive"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => remove(p.id)}>
                          Delete
                        </Button>
                      </div>
                      {p.status !== "rejected" && (
                        <Input
                          placeholder="Rejection reason (required to reject)"
                          value={reasons[p.id] || ""}
                          onChange={(e) => setReasons((r) => ({ ...r, [p.id]: e.target.value }))}
                          className="h-9"
                        />
                      )}
                    </div>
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
