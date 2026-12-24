// Product details — public view; Buy/Cart/Wishlist need login (guests go to /login first).
//
// Server Component: the product and the first page of reviews are fetched on
// the server in parallel (`no-store` — always fresh), so the whole page paints
// without waiting on JavaScript. Everything that needs the session, the cart or
// user input — the buy buttons, the review list/form, the login prompt — lives
// in small client islands that receive this data as props.
import Link from "next/link";
import { Star, ShieldCheck, ArrowLeft, Download } from "lucide-react";
import { MotionDiv, MotionAside } from "@/components/framer";
import { ErrorRetry } from "@/components/status";
import ProductActions from "@/components/product-actions";
import { ReviewsSection, LoginToReviewButton } from "@/components/reviews-section";
import SafeImage from "@/components/safe-image";
import { serverGet } from "@/lib/server-api";
import type { Product, Review } from "@/lib/types";
import { discountedPrice } from "@/lib/utils";

type Params = Promise<{ id: string }>;

export default async function ProductDetailsPage({ params }: { params: Params }) {
  const { id } = await params;

  // Product and reviews are independent — fetch them together.
  // `no-store` keeps the rating/review count fresh: submitting a review calls
  // router.refresh() and the header stats must update immediately.
  const [productResult, reviewsResult] = await Promise.allSettled([
    serverGet<{ product: Product }>(`/api/products/${id}`),
    serverGet<{ reviews: Review[]; totalCount: number }>(
      `/api/reviews/product/${id}?page=1&limit=5`
    ),
  ]);

  if (productResult.status === "rejected") {
    return (
      <div className="py-16">
        <ErrorRetry message={(productResult.reason as Error).message} />
      </div>
    );
  }

  const product = productResult.value.product;
  // A failed reviews request just shows the empty list, same as before.
  const reviews = reviewsResult.status === "fulfilled" ? reviewsResult.value.reviews : [];
  const reviewTotal =
    reviewsResult.status === "fulfilled" ? reviewsResult.value.totalCount : 0;

  const finalPrice = discountedPrice(product.price, product.discountPercent);
  const avgRating = product.averageRating || 0;

  return (
    <div className="bg-canvas">
      {/* Breadcrumb bar */}
      <div className="border-b border-line bg-canvas px-5 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-body">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/explore" className="hover:text-primary">Explore Products</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/explore?category=${encodeURIComponent(product.category)}`} className="hover:text-primary">
              {product.category}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{product.name}</span>
          </nav>
          <Link href="/explore" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to catalog
          </Link>
        </div>
      </div>

      {/* Product overview split grid */}
      <section className="px-5 py-10 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          {/* Left: media + description */}
          <MotionDiv initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            <div className="overflow-hidden rounded-lg border border-line bg-canvas">
              <div className="relative aspect-[705/442] w-full">
                <SafeImage
                  src={product.thumbnail}
                  alt={product.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 58vw"
                  className="object-cover"
                  fallback={
                    <div className="grid h-full w-full place-items-center text-6xl font-bold text-primary/40">
                      {product.name.charAt(0).toUpperCase()}
                    </div>
                  }
                />
              </div>
            </div>
            {product.previewUrl && (
              <a
                href={product.previewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                View live preview →
              </a>
            )}

            <div className="mt-6 rounded-lg border border-line bg-card p-6">
              <h2 className="font-heading text-2xl font-bold text-ink">About This Asset</h2>
              <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-body">
                {product.description}
              </p>

              {product.tags?.length > 0 && (
                <div className="mt-6 border-t border-line pt-5">
                  <h3 className="text-sm font-semibold text-ink">Tags</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-sm border border-line bg-canvas px-2.5 py-1.5 font-mono text-xs text-ink"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </MotionDiv>

          {/* Right: sticky purchase panel */}
          <MotionAside
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-5 lg:sticky lg:top-20 lg:self-start"
          >
            <div className="rounded-lg border border-line bg-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-sm bg-mint px-2 py-0.5 text-xs font-semibold text-primary">
                    {product.category}
                  </span>
                  {product.discountPercent > 0 && (
                    <span className="rounded-sm bg-rust px-2 py-0.5 font-mono text-xs text-primary-foreground">
                      -{product.discountPercent}%
                    </span>
                  )}
                </div>
                <span className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 fill-orange text-orange" aria-hidden="true" />
                  <span className="font-mono text-xs text-ink">
                    {avgRating ? avgRating.toFixed(1) : "New"} ({product.reviewCount || 0})
                  </span>
                </span>
              </div>

              <h1 className="mt-4 font-heading text-2xl font-bold leading-tight text-ink">
                {product.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="font-mono text-2xl font-bold text-ink">${finalPrice.toFixed(2)}</span>
                {product.discountPercent > 0 && (
                  <span className="font-mono text-sm font-bold text-body line-through">
                    ${product.price.toFixed(2)}
                  </span>
                )}
                <span className="text-xs font-semibold text-primary">Commercial License</span>
              </div>

              {/* Order summary preview */}
              <div className="mt-5 space-y-2 rounded-md bg-canvas p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-body">Subtotal</span>
                  <span className="font-mono text-xs text-body">${product.price.toFixed(2)}</span>
                </div>
                {product.discountPercent > 0 && (
                  <div className="flex items-center justify-between">
                    <span className="text-primary">Creator Discount (-{product.discountPercent}%)</span>
                    <span className="font-mono text-xs text-primary">
                      -${(product.price - finalPrice).toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between border-t border-line pt-2">
                  <span className="font-semibold text-ink">Final Amount</span>
                  <span className="font-mono text-sm font-bold text-ink">${finalPrice.toFixed(2)}</span>
                </div>
              </div>

              {/* Actions (client island: session + cart + toasts) */}
              <ProductActions
                productId={product.id}
                productName={product.name}
                finalPrice={finalPrice}
                sellerId={product.sellerId}
              />

              {/* File specifications */}
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
                <div>
                  <dt className="text-xs font-semibold text-body">File Type</dt>
                  <dd className="mt-1 font-mono text-xs text-ink">.{product.fileType?.toUpperCase() || "ZIP"}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-body">Category</dt>
                  <dd className="mt-1 font-mono text-xs text-ink">{product.category}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-body">Last Updated</dt>
                  <dd className="mt-1 font-mono text-xs text-ink">
                    {new Date(product.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "2-digit",
                      year: "numeric",
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-body">Verified Sales</dt>
                  <dd className="mt-1 font-mono text-xs text-ink">{product.totalSales || 0}</dd>
                </div>
              </dl>
            </div>

            {/* Trust strip */}
            <div className="grid gap-3 rounded-lg border border-line bg-card p-4 text-sm sm:grid-cols-2">
              <span className="flex items-center gap-2 text-body">
                <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                Secure Stripe checkout
              </span>
              <span className="flex items-center gap-2 text-body">
                <Download className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                Instant download after payment
              </span>
            </div>
          </MotionAside>
        </div>
      </section>

      {/* Reviews */}
      <section className="border-t border-line bg-card px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
                Verified Customer Reviews
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-body">
                Only verified buyers may submit one review per purchased product. Sellers
                cannot review their own listings.
              </p>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-line bg-card px-4 py-3">
              <Star className="h-5 w-5 fill-orange text-orange" aria-hidden="true" />
              <div>
                <p className="font-mono text-sm font-bold text-ink">
                  {avgRating ? avgRating.toFixed(1) : "—"} / 5.0
                </p>
                <p className="font-mono text-xs text-body">{product.reviewCount || 0} reviews</p>
              </div>
            </div>
          </div>

          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
            {/* Review list + form (client island: session gates, pagination) */}
            <ReviewsSection
              productId={product.id}
              sellerId={product.sellerId}
              initialReviews={reviews}
              initialTotal={reviewTotal}
            />

            {/* Eligible buyer review box / guidance */}
            <aside className="h-fit rounded-lg border border-line bg-canvas p-6">
              <h3 className="text-base font-bold text-ink">Write a verified review</h3>
              <p className="mt-2 text-sm leading-relaxed text-body">
                Reviews are limited to customers who purchased and downloaded this asset.
                One review per product keeps feedback honest and useful.
              </p>
              <ul className="mt-4 space-y-2 text-sm text-body">
                <li className="flex gap-2">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Purchases are verified through Stripe.
                </li>
                <li className="flex gap-2">
                  <Download className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Download the files before you rate them.
                </li>
              </ul>
              <LoginToReviewButton productId={product.id} />
            </aside>
          </div>
        </div>
      </section>
    </div>
  );
}
