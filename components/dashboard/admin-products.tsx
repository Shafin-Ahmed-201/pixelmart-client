"use client";

// Products — the whole panel: heading row with its status filter, table and dialogs.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { StatusBadge, TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ConfirmModal from "@/components/ConfirmModal";
import { apiGet, apiPatch, apiDelete, errorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function AdminProducts() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");

  // Moderation dialogs — "reject" collects its required reason inside the modal.
  const [rejecting, setRejecting] = useState<Product | null>(null);
  const [archiving, setArchiving] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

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

  function askReject(p: Product) {
    setReason("");
    setRejecting(p);
  }

  async function approve(p: Product) {
    try {
      await apiPatch(`/api/products/${p.id}`, { status: "approved", rejectionReason: "" });
      toast.success("Product approved");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  // Reject — the reason is typed in the modal and the button stays disabled
  // until it is filled in, so a rejection can never be sent without one.
  async function confirmReject() {
    const trimmed = reason.trim();
    if (!rejecting || !trimmed) return toast.error("A rejection reason is required");
    setBusy(true);
    try {
      await apiPatch(`/api/products/${rejecting.id}`, {
        status: "rejected",
        rejectionReason: trimmed,
      });
      toast.success("Product rejected");
      setRejecting(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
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
    setBusy(true);
    try {
      await apiPatch(`/api/products/${p.id}`, { status: restoring ? "approved" : "suspended" });
      toast.success(restoring ? "Product restored" : "Product archived");
      setArchiving(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Restoring is harmless and runs straight away; archiving asks first.
  function askArchive(p: Product) {
    if (p.status === "suspended") void archive(p);
    else setArchiving(p);
  }

  async function deleteProduct() {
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
  // `null` means "still fetching" — never flash the empty state before the first response.
  if (products === null) return <TableSkeleton rows={6} columns={5} />;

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
                          <Button size="sm" onClick={() => void approve(p)}>Approve</Button>
                        )}
                        {p.status !== "rejected" && (
                          <Button size="sm" variant="destructive" onClick={() => askReject(p)}>
                            Reject
                          </Button>
                        )}
                        <Button size="sm" variant="outline" onClick={() => toggleFeatured(p)}>
                          {p.featured ? "Unfeature" : "Feature"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => askArchive(p)}>
                          {p.status === "suspended" ? "Restore" : "Archive"}
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => setDeleting(p)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </TableWrap>
          <Pager page={page} totalPages={totalPages} onChange={setPage} />
        </>
      )}

      {/* Reject — required reason lives inside the modal */}
      <ConfirmModal
        isOpen={rejecting !== null}
        title="Reject this product?"
        message={`“${rejecting?.name ?? ""}” will be sent back to its seller together with your reason.`}
        confirmText="Reject product"
        variant="danger"
        isLoading={busy}
        confirmDisabled={!reason.trim()}
        onConfirm={() => void confirmReject()}
        onCancel={() => setRejecting(null)}
      >
        <label htmlFor="rejection-reason" className="mb-2 block text-xs font-semibold text-ink">
          Rejection reason (required)
        </label>
        <Textarea
          id="rejection-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Why is this product being rejected?"
        />
        {!reason.trim() && (
          <p className="mt-1.5 text-xs text-body">Type a reason to enable the button.</p>
        )}
      </ConfirmModal>

      {/* Archive (hide from the catalog) */}
      <ConfirmModal
        isOpen={archiving !== null}
        title="Archive this product?"
        message="It will be hidden from the public catalog until you restore it."
        confirmText="Archive"
        variant="danger"
        isLoading={busy}
        onConfirm={() => {
          if (archiving) void archive(archiving);
        }}
        onCancel={() => setArchiving(null)}
      />

      {/* Delete permanently */}
      <ConfirmModal
        isOpen={deleting !== null}
        title="Delete this product?"
        message={`“${deleting?.name ?? ""}” will be permanently deleted. This cannot be undone.`}
        confirmText="Delete product"
        variant="danger"
        isLoading={busy}
        onConfirm={() => void deleteProduct()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
