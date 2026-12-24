"use client";

// Purchase actions — Buy Now, Add to Cart, wishlist toggle and the login note
// in the sticky product panel. These need the session, the cart and toasts, so
// they stay a client island; the Server Component passes the product's id,
// name, price and seller down as plain props.
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Heart, ShoppingCart, Zap } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiGet, apiPost, apiDelete, errorMessage } from "@/lib/api";
import { useCart } from "@/components/cart-context";
import ConfirmModal from "@/components/ConfirmModal";
import type { Product } from "@/lib/types";

interface ProductActionsProps {
  productId: string;
  productName: string;
  finalPrice: number;
  sellerId: string;
}

export default function ProductActions({
  productId,
  productName,
  finalPrice,
  sellerId,
}: ProductActionsProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user as { id?: string; role?: string } | undefined;
  const cart = useCart();

  const [saved, setSaved] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  // Am I logged in → is this product in my wishlist? (Session-only data.)
  useEffect(() => {
    if (!user) return;
    let alive = true;
    apiGet<{ products: Product[] }>("/api/users/me/wishlist")
      .then((d) => alive && setSaved(d.products.some((p) => p.id === productId)))
      .catch(() => {
        // Silent — the button still works without the initial state.
      });
    return () => {
      alive = false;
    };
  }, [user, productId]);

  const isOwn = user?.id === sellerId;

  function requireLogin(nextPath: string) {
    router.push(`/login?next=${encodeURIComponent(nextPath)}`);
  }

  // Removing from the wishlist asks first — adding stays a single click.
  function toggleWishlist() {
    if (!user) {
      toast.error("Please log in to save products");
      return requireLogin(`/products/${productId}`);
    }
    if (saved) return setConfirmOpen(true);
    void updateWishlist();
  }

  async function updateWishlist() {
    setBusy(true);
    try {
      if (saved) {
        await apiDelete(`/api/users/me/wishlist/${productId}`);
        setSaved(false);
        toast.success("Removed from wishlist");
      } else {
        await apiPost(`/api/users/me/wishlist/${productId}`);
        setSaved(true);
        toast.success("Added to wishlist");
      }
      setConfirmOpen(false);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function addToCart() {
    if (!user) {
      toast.error("Please log in to buy this product");
      return requireLogin(`/products/${productId}`);
    }
    // cart.add() refuses duplicates for the same digital product.
    if (!cart.add(productId)) {
      toast("This product is already in your cart", { icon: "ℹ️" });
      return;
    }
    toast.success("Added to cart");
    // Stay on the page — the navbar badge updates instantly.
  }

  function buyNow() {
    if (!user) {
      toast.error("Please log in to buy this product");
      return requireLogin(`/products/${productId}`);
    }
    cart.replace([productId]); // "Buy Now" checks out this product only
    toast.success("Taking you to checkout…");
    router.push("/checkout");
  }

  return (
    <>
      {/* Sellers don't see buy buttons on their own listing. */}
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

      {/* Remove from wishlist */}
      <ConfirmModal
        isOpen={confirmOpen}
        title="Remove from wishlist?"
        message={`“${productName}” will be removed from your wishlist. You can save it again at any time.`}
        confirmText="Remove"
        variant="danger"
        isLoading={busy}
        onConfirm={() => void updateWishlist()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
