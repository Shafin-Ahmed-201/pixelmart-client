"use client";

// /cart — review the items in your cart, apply a coupon, then go to checkout.
// The totals are computed with exactly the same maths as /checkout so the amount
// shown here always matches the amount Stripe charges.
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowRight, ShieldCheck, ShoppingCart, Tag, Trash2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiGet } from "@/lib/api";
import { useCart } from "@/components/cart-context";
import { Loading, ErrorBox } from "@/components/status";
import { CartSkeleton, OrderSummarySkeleton } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LinkButton from "@/components/ui/link-button";
import ConfirmModal from "@/components/ConfirmModal";
import { validateCoupon, type CouponResult } from "@/lib/coupon";
import { discountedPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

// Price after the creator's discountPercent, rounded the same way checkout rounds it.
function lineTotal(p: Product) {
  return discountedPrice(p.price, p.discountPercent);
}

export default function CartPage() {
  const cart = useCart();
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user as { role?: string } | undefined;

  const [products, setProducts] = useState<Product[]>([]);
  const [reload, setReload] = useState(0);
  // Which cart contents we have already fetched — see `loading` below.
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  // Remove confirmation dialog state.
  const [removingItem, setRemovingItem] = useState<Product | null>(null);

  // Load the full product record for every id in the cart.
  // Individual failures are skipped so one removed product can't break the page.
  useEffect(() => {
    let alive = true;
    const key = `${reload}:${cart.ids.join(",")}`;
    if (cart.ids.length === 0) {
      setProducts([]);
      setLoadedKey(key);
      return;
    }
    Promise.allSettled(cart.ids.map((id) => apiGet<{ product: Product }>(`/api/products/${id}`)))
      .then((results) => {
        if (!alive) return;
        setProducts(results.flatMap((r) => (r.status === "fulfilled" ? [r.value.product] : [])));
      })
      .finally(() => {
        if (alive) setLoadedKey(key);
      });
    return () => {
      alive = false;
    };
  }, [cart.ids, reload]);

  // The cart hydrates from localStorage AFTER the first render, so "no products"
  // only means "the cart is empty" once we have fetched for the current ids.
  // Keying the loading state on the cart contents (instead of a one-way flag
  // that never resets) stops the empty/error state from flashing while the items
  // are still on their way; the `products.length` guard keeps items already on
  // screen during a background refetch.
  const loading = loadedKey !== `${reload}:${cart.ids.join(",")}` && products.length === 0;

  if (isPending) return <Loading label="Checking your session…" />;

  // Totals ------------------------------------------------------------------
  const listSubtotal = products.reduce((sum, p) => sum + p.price, 0);
  const subtotal = products.reduce((sum, p) => sum + lineTotal(p), 0); // what checkout charges before coupon
  const creatorDiscount = listSubtotal - subtotal;
  const couponDiscount = coupon?.valid ? Math.min(coupon.discount, subtotal) : 0;
  const finalAmount = Math.max(Math.round((subtotal - couponDiscount) * 100) / 100, 0);

  async function applyCoupon() {
    if (!code.trim() || couponBusy) return;
    setCouponBusy(true);
    try {
      setCoupon(await validateCoupon(code, subtotal));
    } finally {
      setCouponBusy(false);
    }
  }

  function removeItem() {
    if (!removingItem) return;
    cart.remove(removingItem.id); // updates the navbar badge straight away
    setProducts((list) => list.filter((x) => x.id !== removingItem.id)); // no refetch flash
    setCoupon(null); // totals changed — ask the user to re-apply the coupon
    setRemovingItem(null);
    toast.success("Removed from cart");
  }

  // Every stored id failed to load (product deleted, or the API is down).
  const nothingLoaded = !loading && cart.ids.length > 0 && products.length === 0;

  return (
    <div className="bg-canvas">
      {/* Page header */}
      <div className="border-b border-line bg-canvas px-5 py-15 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="font-mono text-xs font-medium text-primary">YOUR CART</p>
          <h1 className="mt-2 font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
            Shopping Cart
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-body">
            Review your digital assets before checking out. Files unlock the moment
            your payment is verified.
          </p>
        </div>
      </div>

      <div className="px-5 py-10 sm:px-8">
        <div className="mx-auto max-w-7xl">
          {loading ? (
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              <CartSkeleton rows={3} />
              <OrderSummarySkeleton />
            </div>
          ) : nothingLoaded ? (
            <div className="mx-auto max-w-lg">
              <ErrorBox message="We couldn't load the products in your cart." onRetry={() => setReload((r) => r + 1)} />
            </div>
          ) : products.length === 0 ? (
            /* ---------------- Empty state ---------------- */
            <div className="mx-auto max-w-lg rounded-lg border border-line bg-card p-8 text-center sm:p-10">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-md bg-mint text-primary">
                <ShoppingCart className="h-7 w-7" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-heading text-2xl font-bold text-ink">Your cart is empty</h2>
              <p className="mt-2 text-sm leading-relaxed text-body">
                Nothing here yet. Browse the marketplace to find templates, UI kits,
                code packages and other digital assets.
              </p>
              <LinkButton href="/explore" className="mt-6 h-11 px-6">
                Explore Products
                <ArrowRight aria-hidden="true" />
              </LinkButton>
            </div>
          ) : (
            /* ---------------- Items + summary ---------------- */
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
              {/* Cart items */}
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-mono text-xs text-body">
                    {products.length} item{products.length === 1 ? "" : "s"}
                  </p>
                  <Link
                    href="/explore"
                    className="text-sm font-semibold text-primary hover:underline"
                  >
                    Continue shopping
                  </Link>
                </div>

                <div className="space-y-4">
                  {products.map((p) => (
                    <article key={p.id} className="rounded-lg border border-line bg-card p-4 sm:p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                        {/* Thumbnail — fixed 16:10 box so every row lines up */}
                        <Link
                          href={`/products/${p.id}`}
                          className="block w-full shrink-0 overflow-hidden rounded-md border border-line bg-canvas sm:w-28"
                          aria-label={p.name}
                        >
                          <div className="aspect-[16/10] w-full">
                            {p.thumbnail ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={p.thumbnail}
                                alt={p.name}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="grid h-full w-full place-items-center text-2xl font-bold text-primary/40">
                                {p.name.charAt(0).toUpperCase()}
                              </div>
                            )}
                          </div>
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0">
                              <Link
                                href={`/products/${p.id}`}
                                className="text-base font-bold text-ink transition hover:text-primary"
                              >
                                {p.name}
                              </Link>
                              <p className="mt-1 text-sm text-body">{p.category}</p>
                              <p className="mt-1 font-mono text-xs text-body">
                                by {p.sellerName || "PixelMart seller"}
                              </p>
                            </div>

                            {/* Regular + discounted price */}
                            <div className="shrink-0 text-right">
                              <p className="font-mono text-base font-bold text-ink">
                                ${lineTotal(p).toFixed(2)}
                              </p>
                              {p.discountPercent > 0 && (
                                <p className="font-mono text-xs text-body line-through">
                                  ${p.price.toFixed(2)}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
                            {p.discountPercent > 0 && (
                              <span className="rounded-sm bg-mint px-2 py-0.5 font-mono text-xs text-primary">
                                -{p.discountPercent}%
                              </span>
                            )}
                            <button
                              onClick={() => setRemovingItem(p)}
                              className="inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-xs font-semibold text-crimson transition hover:bg-blush"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              {/* Order summary */}
              <aside className="h-fit rounded-lg border border-line bg-card p-6 lg:sticky lg:top-20">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-xl font-bold text-ink">Order Summary</h2>
                  <span className="font-mono text-xs text-body">
                    {products.length} item{products.length === 1 ? "" : "s"}
                  </span>
                </div>

                {/* Coupon — the validate endpoint requires a session, so guests skip it */}
                {user && (
                  <div className="mt-4">
                    <label htmlFor="coupon" className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
                      <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                      Coupon code
                    </label>
                    <div className="flex gap-2">
                      <Input
                        id="coupon"
                        value={code}
                        onChange={(e) => setCode(e.target.value.toUpperCase())}
                        placeholder="Try PIXEL10"
                        className="h-10 w-full min-w-0 rounded-md border border-line bg-card px-3 font-mono text-sm text-ink outline-none placeholder:text-placeholder focus:border-primary"
                      />
                      <Button
                        variant="outline"
                        onClick={applyCoupon}
                        disabled={couponBusy}
                        className="shrink-0 border-line bg-card px-4 font-semibold text-ink hover:bg-canvas"
                      >
                        {couponBusy ? "…" : "Apply"}
                      </Button>
                    </div>
                    {coupon && (
                      <p className={`mt-2 text-sm ${coupon.valid ? "text-primary" : "text-crimson"}`}>
                        {coupon.valid
                          ? `✓ ${coupon.message} (-$${coupon.discount.toFixed(2)})`
                          : coupon.message}
                      </p>
                    )}
                  </div>
                )}

                <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
                  <div className="flex items-center justify-between gap-4">
                    <dt className="text-body">Subtotal</dt>
                    <dd className="font-mono text-xs text-ink">${listSubtotal.toFixed(2)}</dd>
                  </div>
                  {creatorDiscount > 0 && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-primary">Creator Discount</dt>
                      <dd className="font-mono text-xs text-primary">-${creatorDiscount.toFixed(2)}</dd>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex items-center justify-between gap-4">
                      <dt className="text-primary">Coupon ({code})</dt>
                      <dd className="font-mono text-xs text-primary">-${couponDiscount.toFixed(2)}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 border-t border-line pt-3">
                    <dt className="font-semibold text-ink">Final Amount</dt>
                    <dd className="font-mono text-sm font-bold text-ink">${finalAmount.toFixed(2)}</dd>
                  </div>
                </dl>

                {/* Guests get a clear prompt instead of a dead button */}
                {user ? (
                  <LinkButton href="/checkout" className="mt-5 h-11 w-full">
                    Proceed to Checkout
                    <ArrowRight aria-hidden="true" />
                  </LinkButton>
                ) : (
                  <div className="mt-5 rounded-md bg-canvas p-4 text-center">
                    <p className="text-sm font-semibold text-ink">Log in to check out</p>
                    <p className="mt-1 text-xs leading-relaxed text-body">
                      Your cart is saved on this device, so it will still be here when
                      you come back.
                    </p>
                    <LinkButton
                      href={`/login?next=${encodeURIComponent("/cart")}`}
                      className="mt-3 h-11 w-full"
                    >
                      Log in to continue
                    </LinkButton>
                  </div>
                )}

                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-body">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  Payments are processed and verified by Stripe.
                </p>
              </aside>
            </div>
          )}
        </div>
      </div>

      {/* Remove confirmation */}
      <ConfirmModal
        isOpen={removingItem !== null}
        title="Remove from cart?"
        message={`“${removingItem?.name ?? ""}” will be removed from your cart. You can add it again at any time.`}
        confirmText="Remove"
        variant="danger"
        onConfirm={removeItem}
        onCancel={() => setRemovingItem(null)}
      />
    </div>
  );
}
