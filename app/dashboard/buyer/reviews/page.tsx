"use client";

// My reviews — edit or delete your own reviews.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import ConfirmModal from "@/components/ConfirmModal";
import { apiGet, apiDelete, errorMessage } from "@/lib/api";

interface MyReview {
  id: string;
  productName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<MyReview[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Delete confirmation dialog state.
  const [deleting, setDeleting] = useState<MyReview | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<{ reviews: MyReview[]; totalPages: number }>(`/api/reviews/mine?page=${page}&limit=10`)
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

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await apiDelete(`/api/reviews/${deleting.id}`);
      toast.success("Review deleted");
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
  if (reviews === null) return <TableSkeleton rows={6} columns={5} />;
  if (reviews.length === 0)
    return <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">You haven&apos;t reviewed anything yet.</p>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">My reviews</h1>
        <p className="mt-1 text-sm text-body">Edit or remove the reviews you have written.</p>
      </div>
      <TableWrap>
        <thead>
          <tr><Th>Product</Th><Th>Rating</Th><Th>Comment</Th><Th>Date</Th><Th /></tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.id} className="border-t">
              <Td className="font-semibold text-ink">{r.productName}</Td>
              <Td className="font-mono text-xs text-orange">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</Td>
              <Td className="max-w-[280px]">{r.comment}</Td>
              <Td className="font-mono text-xs">{new Date(r.createdAt).toLocaleDateString()}</Td>
              <Td>
                <Button variant="destructive" size="sm" onClick={() => setDeleting(r)}>
                  Delete
                </Button>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />

      {/* Delete confirmation */}
      <ConfirmModal
        isOpen={deleting !== null}
        title="Delete this review?"
        message={`Your review of “${deleting?.productName ?? ""}” will be permanently removed.`}
        confirmText="Delete review"
        variant="danger"
        isLoading={busy}
        onConfirm={() => void remove()}
        onCancel={() => setDeleting(null)}
      />
    </div>
  );
}
