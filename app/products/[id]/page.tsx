"use client";

// Product details — public view; Buy/Cart/Wishlist need login (guests go to /login first).
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Heart, Star, ShoppingCart, Zap, ShieldCheck, ArrowLeft } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiGet, apiPost, apiDelete, errorMessage } from "@/lib/api";
import { Loading, ErrorBox } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { Order, Product, Review } from "@/lib/types";

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as { id?: string; role?: string } | undefined;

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
          apiGet<{ reviews: Review[] }>(`/api/reviews/product/${id}?limit=50`),
        ]);
        if (!alive) return;
        setSaved(wish.products.some((p) => p.id === id));
        setHasPurchased(
          orders.orders.some((o) => o.status === "paid" && o.items.some((it) => it.productId === id))
        );
        setMyReview(mine.reviews.find((r) => r.buyerId === user.id) || null);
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

  async function toggleWishlist() {
    if (!user) {
      toast.error("Please log in to save products");
      return requireLogin(`/products/${id}`);
    }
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
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  function addToCart() {
    if (!user) {
      toast.error("Please log in to buy this product");
      return requireLogin(`/products/${id}`);
    }
    const cart = JSON.parse(localStorage.getItem("cart") || "[]") as string[];
    if (!cart.includes(id)) cart.push(id);
    localStorage.setItem("cart", JSON.stringify(cart));
    toast.success("Added to cart");
    router.push("/checkout");
  }

  function buyNow() {
    if (!user) {
      toast.error("Please log in to buy this product");
      return requireLogin(`/products/${id}`);
    }
    localStorage.setItem("cart", JSON.stringify([id]));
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

  async function deleteMyReview() {
    if (!myReview) return;
    if (!confirm("Delete your review?")) return;
    try {
      await apiDelete(`/api/reviews/${myReview.id}`);
      setMyReview(null);
      toast.success("Review deleted");
      setReload((r) => r + 1);
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  if (error) return <div className="py-16"><ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} /></div>;
  if (!product) return <Loading label="Loading product…" />;

  const finalPrice =
    product.discountPercent > 0
      ? Math.round(product.price * (1 - product.discountPercent / 100) * 100) / 100
      : product.price;
  const isOwn = user?.id === product.sellerId;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8">
      <Link href="/explore" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" /> Back to explore
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Media */}
        <motion.div initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }}>
          <div className="aspect-video overflow-hidden rounded-xl border bg-muted">
            {product.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={product.thumbnail} alt={product.name} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center bg-gradient-to-br from-primary/20 to-secondary/30 text-6xl font-bold text-primary/50">
                {product.name.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          {product.previewUrl && (
            <a href={product.previewUrl} target="_blank" rel="noopener noreferrer" className="mt-3 block text-sm text-primary hover:underline">
              View live preview →
            </a>
          )}
        </motion.div>

        {/* Info */}
        <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.4 }} className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{product.category}</span>
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs">{product.fileType}</span>
          </div>
          <h1 className="text-3xl font-bold">{product.name}</h1>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {product.averageRating?.toFixed(1) || "No rating"} ({product.reviewCount || 0} reviews)
            </span>
            <span>·</span>
            <span>{product.totalSales || 0} sales</span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-4xl font-extrabold">${finalPrice.toFixed(2)}</span>
            {product.discountPercent > 0 && (
              <span className="text-lg text-muted-foreground line-through">${product.price.toFixed(2)}</span>
            )}
          </div>

          <p className="whitespace-pre-line text-muted-foreground">{product.description}</p>

          {product.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {product.tags.map((t) => (
                <span key={t} className="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">#{t}</span>
              ))}
            </div>
          )}

          {/* Actions */}
          {!isOwn && (
            <div className="flex flex-wrap gap-3 pt-2">
              <Button size="lg" onClick={buyNow} className="gap-2">
                <Zap className="h-4 w-4" /> Buy now
              </Button>
              <Button size="lg" variant="outline" onClick={addToCart} className="gap-2">
                <ShoppingCart className="h-4 w-4" /> Add to cart
              </Button>
              <Button size="lg" variant="secondary" onClick={toggleWishlist} className="gap-2">
                <Heart className={`h-4 w-4 ${saved ? "fill-destructive text-destructive" : ""}`} />
                {saved ? "Saved" : "Wishlist"}
              </Button>
            </div>
          )}
          {!user && <p className="text-xs text-muted-foreground">Log in to buy, save or review this product.</p>}

          <div className="grid gap-3 rounded-xl border bg-card p-4 text-sm sm:grid-cols-2">
            <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Secure Stripe checkout</span>
            <span className="flex items-center gap-2"><Zap className="h-4 w-4 text-primary" /> Instant download after payment</span>
          </div>
        </motion.div>
      </div>

      {/* Reviews */}
      <section className="space-y-5">
        <h2 className="text-2xl font-bold">Customer reviews</h2>

        {/* Review form — only verified buyers who purchased, 1 per product, never own product */}
        {user && !isOwn && hasPurchased && !myReview && (
          <form onSubmit={submitReview} className="space-y-3 rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Your rating:</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    aria-label={`${s} stars`}
                    className="p-0.5"
                  >
                    <Star className={`h-5 w-5 ${s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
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
          <p className="text-sm text-muted-foreground">You cannot review your own product.</p>
        )}
        {user && !hasPurchased && (
          <p className="text-sm text-muted-foreground">Only buyers who purchased this product can review it.</p>
        )}

        {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet.</p>}
        <div className="space-y-4">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border bg-card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-sm text-primary">
                    {r.buyerName?.charAt(0).toUpperCase() || "B"}
                  </span>
                  <span className="text-sm font-medium">{r.buyerName || "Buyer"}</span>
                </div>
                <span className="flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className={`h-4 w-4 ${s < r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`} />
                  ))}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{r.comment}</p>
              {r.buyerId === user?.id && (
                <button onClick={deleteMyReview} className="mt-2 text-xs text-destructive hover:underline">
                  Delete my review
                </button>
              )}
            </div>
          ))}
        </div>

        {reviewTotal > 5 && (
          <div className="flex gap-2">
            <button
              disabled={reviewPage <= 1}
              onClick={() => setReviewPage((p) => p - 1)}
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Previous
            </button>
            <span className="self-center text-sm text-muted-foreground">Page {reviewPage}</span>
            <button
              disabled={reviewPage * 5 >= reviewTotal}
              onClick={() => setReviewPage((p) => p + 1)}
              className="rounded-md border px-3 py-1.5 text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
