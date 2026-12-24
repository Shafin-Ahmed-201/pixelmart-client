"use client";

// Reviews — the list, the "write a review" form, pagination and the delete
// confirm. Whether you may review (logged in · purchased · not your own
// product) is session data, so it all loads in the browser with lib/api.ts;
// the Server Component passes the first page of reviews down as props so the
// list renders on the first paint.
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Star } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiGet, apiPost, apiDelete, errorMessage } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ConfirmModal from "@/components/ConfirmModal";
import type { Order, Review } from "@/lib/types";

interface ReviewsSectionProps {
  productId: string;
  sellerId: string;
  initialReviews: Review[];
  initialTotal: number;
}

export function ReviewsSection({
  productId,
  sellerId,
  initialReviews,
  initialTotal,
}: ReviewsSectionProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as { id?: string; role?: string } | undefined;
  const isOwn = user?.id === sellerId;

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewTotal, setReviewTotal] = useState(initialTotal);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [myReview, setMyReview] = useState<Review | null>(null);
  const [reload, setReload] = useState(0);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // The first page of reviews came from the server — skip the effect's first
  // run so we don't immediately fetch the same data again in the browser.
  const skipFirstFetch = useRef(true);

  // Did I buy this product / did I already review it? (Session-only data.)
  useEffect(() => {
    if (!user) return;
    let alive = true;
    (async () => {
      try {
        const [orders, mine] = await Promise.all([
          apiGet<{ orders: Order[] }>("/api/orders/me?limit=50"),
          apiGet<{ reviews: Review[] }>(`/api/reviews/mine?productId=${productId}`),
        ]);
        if (!alive) return;
        setHasPurchased(
          orders.orders.some((o) => o.status === "paid" && o.items.some((it) => it.productId === productId))
        );
        setMyReview(mine.reviews[0] || null);
      } catch {
        // Silent — the page still works without these gates.
      }
    })();
    return () => {
      alive = false;
    };
  }, [user, productId, reload]);

  // Reviews (paginated). The first page came from the server, so only fetch
  // again when the user actually changes page or submits/deletes a review.
  useEffect(() => {
    if (skipFirstFetch.current) {
      skipFirstFetch.current = false;
      return;
    }
    let alive = true;
    apiGet<{ reviews: Review[]; totalCount: number }>(
      `/api/reviews/product/${productId}?page=${reviewPage}&limit=5`
    )
      .then((d) => {
        if (!alive) return;
        setReviews(d.reviews);
        setReviewTotal(d.totalCount);
      })
      .catch(() => {
        // Keep whatever we already show — a failed page change isn't fatal.
      });
    return () => {
      alive = false;
    };
  }, [productId, reviewPage, reload]);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setReviewError("");
    setSubmitting(true);
    try {
      await apiPost("/api/reviews", { productId, rating, comment });
      setComment("");
      toast.success("Review submitted — thanks!");
      setReload((r) => r + 1);
      // Refresh the server-rendered product stats (rating + review count).
      router.refresh();
    } catch (err) {
      setReviewError((err as Error).message);
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteMyReview() {
    if (!myReview) return;
    setBusy(true);
    try {
      await apiDelete(`/api/reviews/${myReview.id}`);
      setMyReview(null);
      toast.success("Review deleted");
      setConfirmOpen(false);
      setReload((r) => r + 1);
      router.refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Review form — only verified buyers who purchased, 1 per product, never own product */}
      {user && !isOwn && hasPurchased && !myReview && (
        <form onSubmit={submitReview} className="space-y-3 rounded-lg border border-line bg-card p-5">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-ink">Your rating:</span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setRating(s)}
                  aria-label={`${s} stars`}
                  className="p-0.5"
                >
                  <Star
                    className={`h-5 w-5 ${s <= rating ? "fill-orange text-orange" : "text-line"}`}
                  />
                </button>
              ))}
            </div>
          </div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this product…"
            rows={3}
          />
          {reviewError && <p className="text-sm text-destructive">{reviewError}</p>}
          <Button type="submit" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit review"}
          </Button>
        </form>
      )}
      {user && hasPurchased && isOwn && (
        <p className="text-sm text-body">You cannot review your own product.</p>
      )}
      {user && !hasPurchased && (
        <p className="text-sm text-body">
          Only buyers who purchased this product can review it.
        </p>
      )}

      {reviews.length === 0 && (
        <p className="rounded-lg border border-line bg-canvas p-6 text-sm text-body">
          No reviews yet.
        </p>
      )}

      {reviews.map((r) => (
        <article key={r.id} className="rounded-lg border border-line bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-ink">{r.buyerName || "Buyer"}</span>
              <span className="rounded-sm bg-mint px-2 py-0.5 font-mono text-xs text-primary">
                Verified Buyer
              </span>
            </div>
            <span className="flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-orange text-orange" aria-hidden="true" />
              <span className="font-mono text-xs text-ink">{r.rating.toFixed(1)}</span>
            </span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-body">{r.comment}</p>
          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
            <span className="font-mono text-xs text-body">
              {new Date(r.createdAt).toLocaleDateString(undefined, {
                month: "short",
                day: "2-digit",
                year: "numeric",
              })}
            </span>
            {r.buyerId === user?.id && (
              <button
                onClick={() => setConfirmOpen(true)}
                className="text-xs font-semibold text-destructive hover:underline"
              >
                Delete my review
              </button>
            )}
          </div>
        </article>
      ))}

      {reviewTotal > 5 && (
        <div className="flex items-center justify-center gap-3">
          <button
            disabled={reviewPage <= 1}
            onClick={() => setReviewPage((p) => p - 1)}
            className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
          >
            Previous
          </button>
          <span className="font-mono text-xs text-body">Page {reviewPage}</span>
          <button
            disabled={reviewPage * 5 >= reviewTotal}
            onClick={() => setReviewPage((p) => p + 1)}
            className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* Delete my review */}
      <ConfirmModal
        isOpen={confirmOpen}
        title="Delete your review?"
        message="Your review and its rating will be permanently removed."
        confirmText="Delete review"
        variant="danger"
        isLoading={busy}
        onConfirm={() => void deleteMyReview()}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}

// The aside's "Log in to review" button — only rendered for guests.
export function LoginToReviewButton({ productId }: { productId: string }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  if (session?.user) return null;

  return (
    <Button
      variant="outline"
      className="mt-5 w-full border-line bg-card text-ink hover:bg-card"
      onClick={() => router.push(`/login?next=${encodeURIComponent(`/products/${productId}`)}`)}
    >
      Log in to review
    </Button>
  );
}
