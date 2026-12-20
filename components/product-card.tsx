"use client";

// ProductCard — uniform card used on home, explore, wishlist and dashboards.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Heart, Star } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiPost, apiDelete, errorMessage } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";

interface Props {
  product: Product;
  inWishlist?: boolean;
  onWishlistChange?: (productId: string, added: boolean) => void;
  index?: number;
}

export default function ProductCard({ product, inWishlist = false, onWishlistChange, index = 0 }: Props) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [saved, setSaved] = useState(inWishlist);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const finalPrice =
    product.discountPercent > 0
      ? Math.round(product.price * (1 - product.discountPercent / 100) * 100) / 100
      : product.price;

  // Removing from the wishlist asks first — saving stays a single click.
  function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault(); // don't follow the card link
    if (!session) {
      router.push(`/login?next=/products/${product.id}`); // guests go to login first
      return;
    }
    if (busy) return;
    if (saved) {
      setConfirmOpen(true);
      return;
    }
    void updateWishlist();
  }

  async function updateWishlist() {
    if (busy) return;
    setBusy(true);
    try {
      if (saved) {
        await apiDelete(`/api/users/me/wishlist/${product.id}`);
        setSaved(false);
        onWishlistChange?.(product.id, false);
        toast.success("Removed from wishlist");
      } else {
        await apiPost(`/api/users/me/wishlist/${product.id}`);
        setSaved(true);
        onWishlistChange?.(product.id, true);
        toast.success("Added to wishlist");
      }
      setConfirmOpen(false);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
        className="h-full"
      >
        <Link
          href={`/products/${product.id}`}
          className="group flex h-full flex-col overflow-hidden rounded-lg border border-line bg-card transition-colors duration-300 hover:border-primary"
        >
          {/* Thumbnail with fallback so cards never look broken */}
          <div className="relative aspect-[8/5] overflow-hidden bg-canvas">
            {product.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.thumbnail}
                alt={product.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="grid h-full w-full place-items-center bg-canvas text-3xl font-bold text-primary/40">
                {product.name.charAt(0).toUpperCase()}
              </div>
            )}
            {product.discountPercent > 0 && (
              <span className="absolute left-2 top-2 rounded-sm bg-rust px-1.5 py-0.5 font-mono text-xs font-medium text-primary-foreground">
                -{product.discountPercent}%
              </span>
            )}
            <button
              onClick={toggleWishlist}
              aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
              className="absolute right-2 top-2 rounded-md border border-line bg-card/90 p-2 text-body backdrop-blur transition hover:text-primary"
            >
              <Heart className={cn("h-4 w-4", saved ? "fill-destructive text-destructive" : "")} />
            </button>
          </div>

          <div className="flex flex-1 flex-col gap-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-xs font-semibold text-primary">{product.category}</span>
              <span className="flex shrink-0 items-center gap-1">
                <Star className="h-4 w-4 fill-orange text-orange" />
                <span className="font-mono text-xs text-ink">
                  {product.averageRating?.toFixed(1) || "New"}
                </span>
              </span>
            </div>
            <h3 className="line-clamp-2 text-base font-bold leading-snug text-ink group-hover:text-primary">
              {product.name}
            </h3>
            <div className="mt-auto flex items-baseline gap-2 pt-1">
              <span className="font-mono text-sm font-bold text-ink">${finalPrice.toFixed(2)}</span>
              {product.discountPercent > 0 && (
                <span className="font-mono text-xs text-body line-through">${product.price.toFixed(2)}</span>
              )}
            </div>
            {/* Consistent CTA on every product card */}
            <span className="mt-1 inline-flex h-7 items-center justify-center rounded-md bg-mint px-3 text-xs font-semibold text-body transition group-hover:bg-primary group-hover:text-primary-foreground">
              View Details
            </span>
          </div>
        </Link>
      </motion.div>

      {/* Sibling of the card link so clicks inside the dialog can never navigate */}
      <ConfirmModal
        isOpen={confirmOpen}
        title="Remove from wishlist?"
        message={`“${product.name}” will be removed from your wishlist. You can save it again at any time.`}
        confirmText="Remove"
        variant="danger"
        isLoading={busy}
        onConfirm={() => void updateWishlist()}
        onCancel={() => setConfirmOpen(false)}
      />
    </>
  );
}
