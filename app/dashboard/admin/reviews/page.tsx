"use client";

// Reviews — admin moderation; removing someone else's review requires a reason.
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ErrorBox } from "@/components/status";
import { TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiGet, apiDelete, errorMessage } from "@/lib/api";

interface AdminReview {
  id: string;
  productId: string;
  productName: string;
  buyerId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [reasons, setReasons] = useState<Record<string, string>>({});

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

  async function remove(id: string) {
    const reason = reasons[id]?.trim();
    if (!reason) {
      return toast.error("A moderation reason is required to remove a review");
    }
    if (!confirm("Remove this review?")) return;
    try {
      await apiDelete(`/api/reviews/${id}`, { reason });
      toast.success("Review removed");
      setReload((r) => r + 1);
    } catch (e) {
      toast.error(errorMessage(e));
    }
  }

  if (error) return <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />;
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
                <div className="space-y-2">
                  <Input
                    placeholder="Removal reason (required)"
                    value={reasons[r.id] || ""}
                    onChange={(e) => setReasons((x) => ({ ...x, [r.id]: e.target.value }))}
                    className="h-9"
                  />
                  <Button size="sm" variant="destructive" onClick={() => void remove(r.id)}>
                    Remove
                  </Button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </div>
  );
}
