// Reviews — admin moderation; removing someone else's review requires a reason.
//
// Server Component: the heading is static, so it ships in the HTML; only the
// moderation table (fetch, removal dialog) stays a client widget below.
import AdminReviews from "@/components/dashboard/admin-reviews";

export default function AdminReviewsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">Review moderation</h1>
        <p className="mt-1 text-sm text-body">Removing a review requires a moderation reason.</p>
      </div>
      <AdminReviews />
    </div>
  );
}
