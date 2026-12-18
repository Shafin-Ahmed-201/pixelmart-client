"use client";

// Checkout — order summary, coupon input, then redirect to Stripe Checkout.
// Prices shown here are re-calculated by the server; this is display only.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { apiGet, apiPost, errorMessage } from "@/lib/api";
import { Loading, ErrorBox } from "@/components/status";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/types";

interface CouponResult {
  valid: boolean;
  message: string;
  discount: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<CouponResult | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  const [placing, setPlacing] = useState(false);
  const [placeError, setPlaceError] = useState("");

  // Guests are sent to login and come back here afterwards.
  useEffect(() => {
    if (!isPending && !session) router.replace(`/login?next=${encodeURIComponent("/checkout")}`);
  }, [isPending, session, router]);

  // Load the cart (localStorage holds product ids).
  useEffect(() => {
    if (!session) return;
    let alive = true;
    const ids: string[] = JSON.parse(localStorage.getItem("cart") || "[]");
    if (ids.length === 0) {
      setLoading(false);
      return;
    }
    Promise.all(ids.map((id) => apiGet<{ product: Product }>(`/api/products/${id}`)))
      .then((results) => alive && setProducts(results.map((r) => r.product)))
      .catch((e) => alive && setError((e as Error).message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [session]);

  if (isPending || !session) return <Loading label="Checking your session…" />;
  if (loading) return <Loading label="Loading your cart…" />;
  if (error) return <div className="py-16"><ErrorBox message={error} /></div>;

  const subtotal = products.reduce((sum, p) => {
    const price = p.discountPercent > 0 ? p.price * (1 - p.discountPercent / 100) : p.price;
    return sum + Math.round(price * 100) / 100;
  }, 0);
  const discount = coupon?.valid ? Math.min(coupon.discount, subtotal) : 0;
  const total = Math.max(Math.round((subtotal - discount) * 100) / 100, 0);

  async function applyCoupon() {
    if (!code.trim() || couponBusy) return;
    setCouponBusy(true);
    setPlaceError("");
    try {
      const res = await apiPost<CouponResult>("/api/coupons/validate", { code: code.trim(), subtotal });
      setCoupon(res);
      if (res.valid) toast.success(`Coupon applied — you save $${res.discount.toFixed(2)}`);
      else toast.error(res.message || "Invalid coupon");
    } catch (e) {
      setCoupon({ valid: false, message: (e as Error).message, discount: 0 });
      toast.error(errorMessage(e));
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

  // Remove a single item from the cart (localStorage holds product ids).
  function removeFromCart(productId: string) {
    const ids: string[] = JSON.parse(localStorage.getItem("cart") || "[]");
    localStorage.setItem("cart", JSON.stringify(ids.filter((id) => id !== productId)));
    setProducts((list) => list.filter((p) => p.id !== productId));
    setCoupon(null); // totals changed — ask the user to re-apply the coupon
    toast.success("Removed from cart");
  }

  if (products.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-muted-foreground">Find something you love in the marketplace.</p>
        <Link href="/explore" className="mt-6 inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">
          Explore products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-3xl font-bold">Checkout</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Order summary */}
        <div className="space-y-3">
          <h2 className="font-semibold">Order summary</h2>
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-4 rounded-xl border bg-card p-4">
              <div>
                <Link href={`/products/${p.id}`} className="font-medium hover:text-primary">
                  {p.name}
                </Link>
                <p className="text-sm text-muted-foreground">{p.category} · {p.fileType}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-semibold">
                  ${(p.discountPercent > 0 ? p.price * (1 - p.discountPercent / 100) : p.price).toFixed(2)}
                </span>
                <button
                  onClick={() => removeFromCart(p.id)}
                  className="text-sm text-destructive hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Payment panel */}
        <div className="h-fit space-y-4 rounded-xl border bg-card p-5">
          <h2 className="font-semibold">Payment</h2>

          {/* Coupon */}
          <div className="flex gap-2">
            <Input
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Coupon code"
              aria-label="Coupon code"
            />
            <Button variant="outline" onClick={applyCoupon} disabled={couponBusy}>
              {couponBusy ? "…" : "Apply"}
            </Button>
          </div>
          {coupon && (
            <p className={`text-sm ${coupon.valid ? "text-green-600" : "text-destructive"}`}>
              {coupon.valid ? `✓ ${coupon.message} (-$${coupon.discount.toFixed(2)})` : coupon.message}
            </p>
          )}

          <dl className="space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>${subtotal.toFixed(2)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Discount</dt><dd>-${discount.toFixed(2)}</dd></div>
            <div className="flex justify-between text-base font-bold"><dt>Total</dt><dd>${total.toFixed(2)}</dd></div>
          </dl>

          {placeError && <p className="text-sm text-destructive">{placeError}</p>}

          <Button className="w-full" size="lg" onClick={placeOrder} disabled={placing}>
            {placing ? "Redirecting to Stripe…" : `Pay $${total.toFixed(2)} with Stripe`}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Payments are processed and verified by Stripe.
          </p>
        </div>
      </div>
    </div>
  );
}
