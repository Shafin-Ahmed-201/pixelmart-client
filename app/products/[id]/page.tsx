"use client";

// Product details — public view; Buy/Cart/Wishlist need login (guests go to /login first).
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Heart, Star, ShoppingCart, Zap, ShieldCheck, ArrowLeft, Download } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiGet, apiPost, apiDelete, errorMessage } from "@/lib/api";
import { useCart } from "@/components/cart-context";
import { ErrorBox } from "@/components/status";
import { ProductDetailSkeleton } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import ConfirmModal from "@/components/ConfirmModal";
import type { Order, Product, Review } from "@/lib/types";
import { discountedPrice } from "@/lib/utils";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as { id?: string; role?: string } | undefined;
  const cart = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewPage, setReviewPage] = useState(1);
  const [reviewTotal, setReviewTotal] = useState(0);
  const [saved, setSaved] = useState(false);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [myReview, setMyReview] = useState<Review | null>(null);

  // Confirmation dialogs for the destructive actions below.
  const [reviewConfirmOpen, setReviewConfirmOpen] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [wishlistConfirmOpen, setWishlistConfirmOpen] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);

  const loadProduct = useCallback(() => {
    let alive = true;
    setError("");
    apiGet<{ product: Product }>(`/api/products/${id}`)
      .then((d) => alive && setProduct(d.product))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => loadProduct(), [loadProduct, reload]);

  // Reviews (paginated, public)
  useEffect(() => {
    let alive = true;
    apiGet<{ reviews: Review[]; totalCount: number }>(`/api/reviews/product/${id}?page=${reviewPage}&limit=5`)
      .then((d) => {
        if (!alive) return;
        setReviews(d.reviews);
        setReviewTotal(d.totalCount);
      })
      .catch(() => alive && setReviews([]));
    return () => {
      alive = false;
    };
  }, [id, reviewPage, reload]);

  // Am I logged in → is this product in my wishlist / did I buy it / did I review it?
  useEffect(() => {
    if (!user) return;
    let alive = true;
    (async () => {
      try {
        const [wish, orders, mine] = await Promise.all([
          apiGet<{ products: Product[] }>("/api/users/me/wishlist"),
          apiGet<{ orders: Order[] }>("/api/orders/me?limit=50"),
          apiGet<{ reviews: Review[] }>(`/api/reviews/mine?productId=${id}`),
        ]);
        if (!alive) return;
        setSaved(wish.products.some((p) => p.id === id));
        setHasPurchased(
          orders.orders.some((o) => o.status === "paid" && o.items.some((it) => it.productId === id))
        );
        setMyReview(mine.reviews[0] || null);
      } catch {
        // Silent — these are nice-to-haves; the page still works.
      }
    })();
    return () => {
      alive = false;
    };
  }, [user, id, reload]);

  function requireLogin(nextPath: string) {
    router.push(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  // Removing from the wishlist asks first — adding stays a single click.
  function toggleWishlist() {
    if (!user) {
      toast.error("Please log in to save products");
      return requireLogin(`/products/${id}`);
    }
    if (saved) return setWishlistConfirmOpen(true);
    void updateWishlist();
  }

  async function updateWishlist() {
    setWishlistBusy(true);
    try {
      if (saved) {
        await apiDelete(`/api/users/me/wishlist/${id}`);
        setSaved(false);
        toast.success("Removed from wishlist");
      } else {
        await apiPost(`/api/users/me/wishlist/${id}`);
        setSaved(true);
        toast.success("Added to wishlist");
      }
      setWishlistConfirmOpen(false);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setWishlistBusy(false);
    }
  }

  function addToCart() {
    if (!user) {
      toast.error("Please log in to buy this product");
      return requireLogin(`/products/${id}`);
    }
    // cart.add() refuses duplicates for the same digital product.
    if (!cart.add(id)) {
      toast("This product is already in your cart", { icon: "ℹ️" });
      return;
    }
    toast.success("Added to cart");
    // Stay on the page — the navbar badge updates instantly.
  }

  function buyNow() {
    if (!user) {
      toast.error("Please log in to buy this product");
      return requireLogin(`/products/${id}`);
    }
    cart.replace([id]); // "Buy Now" checks out this product only
    toast.success("Taking you to checkout…");
    router.push("/checkout");
  }

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    setReviewError("");
    setSubmitting(true);
    try {
      await apiPost("/api/reviews", { productId: id, rating, comment });
      setComment("");
      toast.success("Review submitted — thanks!");
      setReload((r) => r + 1);
    } catch (err) {
      setReviewError((err as Error).message);
      toast.error(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  function askDeleteReview() {
    if (myReview) setReviewConfirmOpen(true);
  }

  async function deleteMyReview() {
    if (!myReview) return;
    setReviewBusy(true);
    try {
      await apiDelete(`/api/reviews/${myReview.id}`);
      setMyReview(null);
      toast.success("Review deleted");
      setReviewConfirmOpen(false);
      setReload((r) => r + 1);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setReviewBusy(false);
    }
  }

  if (error) return <div className="py-16"><ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} /></div>;
  if (!product) return <ProductDetailSkeleton />;

  const finalPrice = discountedPrice(product.price, product.discountPercent);
  const isOwn = user?.id === product.sellerId;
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
          <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
            <div className="overflow-hidden rounded-lg border border-line bg-canvas">
              <div className="aspect-[705/442] w-full">
                {product.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.thumbnail}
                    alt={product.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-6xl font-bold text-primary/40">
                    {product.name.charAt(0).toUpperCase()}
                  </div>
                )}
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
          </motion.div>

          {/* Right: sticky purchase panel */}
          <motion.aside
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

              {/* Actions */}
              {!isOwn && (
                <div className="mt-5 space-y-2.5">
                  <button
                    onClick={buyNow}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary-dark"
                  >
                    <Zap className="h-[18px] w-[18px]" aria-hidden="true" />
                    Buy Now — ${finalPrice.toFixed(2)}
                  </button>
                  <button
                    onClick={addToCart}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-line bg-card px-4 text-sm font-semibold text-ink transition hover:bg-canvas"
                  >
                    <ShoppingCart className="h-[18px] w-[18px]" aria-hidden="true" />
                    Add to Cart
                  </button>
                  <button
                    onClick={toggleWishlist}
                    className="flex h-9 w-full items-center justify-center gap-2 text-sm font-semibold text-body transition hover:text-primary"
                  >
                    <Heart className={`h-4 w-4 ${saved ? "fill-destructive text-destructive" : ""}`} />
                    {saved ? "Saved to wishlist" : "Add to wishlist"}
                  </button>
                </div>
              )}
              {!user && (
                <p className="mt-3 text-xs text-body">
                  Log in to buy, save or review this product.
                </p>
              )}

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
          </motion.aside>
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
            {/* Review list */}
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
                      <button onClick={askDeleteReview} className="text-xs font-semibold text-destructive hover:underline">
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
            </div>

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
              {!user && (
                <Button
                  variant="outline"
                  className="mt-5 w-full border-line bg-card text-ink hover:bg-card"
                  onClick={() => requireLogin(`/products/${id}`)}
                >
                  Log in to review
                </Button>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* Delete my review */}
      <ConfirmModal
        isOpen={reviewConfirmOpen}
        title="Delete your review?"
        message="Your review and its rating will be permanently removed."
        confirmText="Delete review"
        variant="danger"
        isLoading={reviewBusy}
        onConfirm={() => void deleteMyReview()}
        onCancel={() => setReviewConfirmOpen(false)}
      />

      {/* Remove from wishlist */}
      <ConfirmModal
        isOpen={wishlistConfirmOpen}
        title="Remove from wishlist?"
        message={`“${product.name}” will be removed from your wishlist. You can save it again at any time.`}
        confirmText="Remove"
        variant="danger"
        isLoading={wishlistBusy}
        onConfirm={() => void updateWishlist()}
        onCancel={() => setWishlistConfirmOpen(false)}
      />
    </div>
  );
}
