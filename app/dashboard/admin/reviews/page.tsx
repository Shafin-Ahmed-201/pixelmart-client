"use client";

// Reviews — admin moderation; removing someone else's review requires a reason.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ConfirmModal from "@/components/ConfirmModal";
import { apiGet, apiDelete, errorMessage } from "@/lib/api";

interface AdminReview {
  id: string;
  productName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Removal dialog — the required reason is typed inside the modal.
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);

  function askRemove(id: string) {
    setReason("");
    setRemovingId(id);
  }

  async function remove() {
    const trimmed = reason.trim();
    if (!trimmed) {
      return toast.error("A moderation reason is required to remove a review");
    }
    setBusy(true);
    try {
      await apiDelete(`/api/reviews/${removingId}`, { reason: trimmed });
      toast.success("Review removed");
      setRemovingId(null);
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<{ reviews: AdminReview[]; totalPages: number }>(`/api/reviews?page=${page}&limit=10`)
      .then((d) => {
        if (!alive) return;
        setReviews(d.reviews);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page, reload]);

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;
  // `null` means "still fetching" — never flash the empty state before the first response.
  if (reviews === null) return <TableSkeleton rows={6} columns={5} />;
  if (reviews.length === 0)
    return <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No reviews yet.</p>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Review moderation</h1>
        <p className="mt-1 text-sm text-body">Removing a review requires a moderation reason.</p>
      </div>
      <TableWrap>
        <thead>
          <tr><Th>Product</Th><Th>Rating</Th><Th>Comment</Th><Th>Date</Th><Th>Moderation</Th></tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.id} className="border-t">
              <Td className="font-semibold text-ink">{r.productName}</Td>
              <Td className="font-mono text-xs text-orange">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</Td>
              <Td className="max-w-[260px]">{r.comment || "—"}</Td>
              <Td className="font-mono text-xs">{new Date(r.createdAt).toLocaleDateString()}</Td>
              <Td>
                <Button size="sm" variant="destructive" onClick={() => askRemove(r.id)}>
                  Remove
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />

      {/* Remove review — reason is required before the button unlocks */}
      <ConfirmModal
        isOpen={removingId !== null}
        title="Remove this review?"
        message="The review will be deleted for everyone. A moderation reason is required."
        confirmText="Remove review"
        variant="danger"
        isLoading={busy}
        confirmDisabled={!reason.trim()}
        onConfirm={() => void remove()}
        onCancel={() => setRemovingId(null)}
      >
        <label htmlFor="moderation-reason" className="mb-2 block text-xs font-semibold text-ink">
          Moderation reason (required)
        </label>
        <Textarea
          id="moderation-reason"
          rows={3}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Why is this review being removed?"
        />
        {!reason.trim() && (
          <p className="mt-1.5 text-xs text-body">Type a reason to enable the button.</p>
        )}
      </ConfirmModal>
    </div>
  );
}
