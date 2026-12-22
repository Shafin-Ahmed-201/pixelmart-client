"use client";

// Checkout — order summary, coupon input, then redirect to Stripe Checkout.
// Prices shown here are re-calculated by the server; this is display only.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { apiGet, apiPost, errorMessage } from "@/lib/api";
import { useCart } from "@/components/cart-context";
import { Loading, ErrorBox } from "@/components/status";
import { Skeleton } from "@/components/ui/skeleton";
import { CartSkeleton, OrderSummarySkeleton } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validateCoupon, type CouponResult } from "@/lib/coupon";
import { discountedPrice } from "@/lib/utils";
import type { Product } from "@/lib/types";

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const cart = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  // Which cart contents we have already fetched — see `loading` below.
  const [loadedKey, setLoadedKey] = useState<string | null>(null);

  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState("");

  // Guests are sent to login and come back here afterwards.
  useEffect(() => {
    if (!isPending && !session) router.replace(`/login?next=${encodeURIComponent("/checkout")}`);
  }, [isPending, session, router]);

  // Load the cart products. The ids come from the cart context and the product
  // endpoint is public, so this starts straight away instead of waiting for the
  // session check to finish.
  useEffect(() => {
    let alive = true;
    const key = cart.ids.join(",");
    if (cart.ids.length === 0) {
      setProducts([]);
      setLoadedKey(key);
      return;
    }
    Promise.all(cart.ids.map((id) => apiGet<{ product: Product }>(`/api/products/${id}`)))
      .then((results) => alive && setProducts(results.map((r) => r.product)))
      .catch((e) => alive && setError((e as Error).message))
      .finally(() => alive && setLoadedKey(key));
    return () => {
      alive = false;
    };
  }, [cart.ids]);

  // The cart hydrates from localStorage after mount, so "no products" only means
  // "empty" once we have fetched for the current ids. Keying `loading` on the
  // cart contents (instead of a one-way flag) stops the empty state from
  // flashing while the items are still on their way.
  const loading = loadedKey !== cart.ids.join(",") && products.length === 0;

  if (isPending || !session) return <Loading label="Checking your session…" />;
  if (loading)
    return (
      <div className="bg-canvas">
        <div className="mx-auto max-w-6xl px-5 py-15 sm:px-8">
          <Skeleton className="h-9 w-72 max-w-full rounded-sm" />
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <CartSkeleton rows={3} />
            <OrderSummarySkeleton />
          </div>
        </div>
      </div>
    );
  if (error) return <div className="py-16"><ErrorBox message={error} /></div>;

  const subtotal = products.reduce(
    (sum, p) => sum + discountedPrice(p.price, p.discountPercent),
    0
  );
  const discount = coupon?.valid ? Math.min(coupon.discount, subtotal) : 0;
  const total = Math.max(Math.round((subtotal - discount) * 100) / 100, 0);

  async function applyCoupon() {
    if (!code.trim() || couponBusy) return;
    setCouponBusy(true);
    setPlaceError("");
    try {
      setCoupon(await validateCoupon(code, subtotal));
    } finally {
      setCouponBusy(false);
    }
  }

  async function placeOrder() {
    if (placing) return;
    setPlaceError("");
    setPlacing(true);
    try {
      const res = await apiPost<{ url: string }>("/api/payments/create-checkout-session", {
        items: products.map((p) => ({ productId: p.id, quantity: 1 })),
        couponCode: coupon?.valid ? code.trim().toUpperCase() : undefined,
      });
      toast.success("Opening Stripe checkout…");
      window.location.href = res.url; // hand off to Stripe
    } catch (e) {
      setPlaceError((e as Error).message);
      toast.error(errorMessage(e));
      setPlacing(false);
    }
  }

  // Remove a single item from the cart (the context owns the localStorage key).
  function removeFromCart(productId: string) {
    cart.remove(productId);
    setProducts((list) => list.filter((p) => p.id !== productId));
    setCoupon(null); // totals changed — ask the user to re-apply the coupon
    toast.success("Removed from cart");
  }

  if (products.length === 0) {
    return (
      <div className="bg-canvas">
      <div className="mx-auto max-w-lg px-4 py-52 text-center">
        <div className="rounded-lg border border-line bg-card p-8">
          <h1 className="font-heading text-2xl font-bold text-ink">
            Your cart is empty
          </h1>
          <p className="mt-2 text-sm text-body">
            Find something you love in the marketplace.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-dark"
          >
            Explore products
          </Link>
        </div>
      </div>
      </div>
    );
  }

  return (
    <div className="bg-canvas">
    <div className="mx-auto max-w-6xl px-5 py-15 sm:px-8">
      <h1 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
        Complete Your Purchase
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-body">
        Review your digital assets and pay securely with Stripe to unlock
        instant private downloads.
      </p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Order summary */}
        <section className="rounded-lg border border-line bg-card p-6">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-2xl font-bold text-ink">
              Order Summary
            </h2>
            <span className="font-mono text-xs text-body">
              {products.length} items
            </span>
          </div>

          <div className="mt-4">
            {products.map((p, i) => (
              <div
                key={p.id}
                className={`flex items-center justify-between gap-4 py-3 ${
                  i > 0 ? "border-t border-line" : ""
                }`}
              >
                <div className="min-w-0">
                  <Link
                    href={`/products/${p.id}`}
                    className="break-words text-sm font-semibold text-ink transition hover:text-primary"
                  >
                    {p.name}
                  </Link>
                  <p className="mt-1 text-xs text-body">
                    {p.category} · {p.fileType}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-4">
                  <span className="font-mono text-xs font-bold text-ink">
                    ${discountedPrice(p.price, p.discountPercent).toFixed(2)}
                  </span>
                  <button
                    onClick={() => removeFromCart(p.id)}
                    className="text-xs font-semibold text-crimson transition hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Payment panel */}
        <section className="h-fit rounded-lg border border-line bg-card p-6">
          <h2 className="font-heading text-2xl font-bold text-ink">Payment</h2>

          {/* Coupon */}
          <div className="mt-4 flex gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Enter coupon code (try PIXEL10)"
              aria-label="Coupon code"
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
            <p
              className={`mt-3 text-sm ${
                coupon.valid ? "text-primary" : "text-crimson"
              }`}
            >
              {coupon.valid ? `✓ ${coupon.message} (-$${coupon.discount.toFixed(2)})` : coupon.message}
            </p>
          )}

          {/* Totals */}
          <dl className="mt-4 rounded-md bg-canvas p-4">
            <div className="flex items-center justify-between py-2 text-sm text-body">
              <dt>Subtotal</dt>
              <dd className="font-mono text-xs text-body">${subtotal.toFixed(2)}</dd>
            </div>
            <div className="flex items-center justify-between py-2 text-sm text-primary">
              <dt>Discount</dt>
              <dd className="font-mono text-xs text-primary">-${discount.toFixed(2)}</dd>
            </div>
            <div className="mt-1 flex items-center justify-between border-t border-line pt-3 text-sm font-semibold text-ink">
              <dt>Total</dt>
              <dd className="font-mono text-sm font-bold text-ink">${total.toFixed(2)}</dd>
            </div>
          </dl>

          {placeError && <p className="mt-3 text-sm text-crimson">{placeError}</p>}

          <Button
            className="mt-4 h-11 w-full"
            size="lg"
            onClick={placeOrder}
            disabled={placing}
          >
            {placing ? "Redirecting to Stripe…" : `Pay $${total.toFixed(2)} with Stripe`}
          </Button>
          <p className="mt-3 text-center text-xs text-body">
            Payments are processed and verified by Stripe.
          </p>
        </section>
      </div>
    </div>
    </div>
  );
}
