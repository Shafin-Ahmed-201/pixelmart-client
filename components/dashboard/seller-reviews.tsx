"use client";

// Reviews on my products — the table, skeleton, error and pager.
import { useEffect, useState } from "react";
import { ErrorBox } from "@/components/status";
import { TableSkeleton } from "@/components/skeletons";
import { TableWrap, Td, Th, Pager } from "@/components/table-parts";
import { apiGet } from "@/lib/api";

interface SellerReview {
  id: string;
  productName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export default function SellerReviews() {
  const [reviews, setReviews] = useState<SellerReview[] | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<{ reviews: SellerReview[]; totalPages: number }>(`/api/reviews/seller?page=${page}&limit=10`)
      .then((d) => {
        if (!alive) return;
        setReviews(d.reviews);
        setTotalPages(d.totalPages);
      })
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [page]);

  if (error) return <ErrorBox message={error} />;
  // `null` means "still fetching" — never flash the empty state before the first response.
  if (reviews === null) return <TableSkeleton rows={6} columns={4} />;
  if (reviews.length === 0)
    return <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">No reviews on your products yet.</p>;

  // Fragment, not a wrapper div — the page's `space-y-4` already stacks the
  // heading, the table and the pager.
  return (
    <>
      <TableWrap>
        <thead>
          <tr><Th>Product</Th><Th>Rating</Th><Th>Comment</Th><Th>Date</Th></tr>
        </thead>
        <tbody>
          {reviews.map((r) => (
            <tr key={r.id} className="border-t">
              <Td className="font-semibold text-ink">{r.productName}</Td>
              <Td className="font-mono text-xs text-orange">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</Td>
              <Td className="max-w-[320px]">{r.comment || "—"}</Td>
              <Td className="font-mono text-xs">{new Date(r.createdAt).toLocaleDateString()}</Td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
      <Pager page={page} totalPages={totalPages} onChange={setPage} />
    </>
  );
}
