"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { Heart, Star, ArrowUpRight } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { apiPost, apiDelete, errorMessage } from "@/lib/api";
import ConfirmModal from "@/components/ConfirmModal";
import SafeImage from "@/components/safe-image";
import type { Product } from "@/lib/types";
import { cn, discountedPrice } from "@/lib/utils";

interface Props {
  product: Product;
  inWishlist?: boolean;
  onWishlistChange?: (productId: string, added: boolean) => void;
  index?: number;
}

export default function ProductCard({
  product,
  inWishlist = false,
  onWishlistChange,
  index = 0,
}: Props) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [saved, setSaved] = useState(inWishlist);
  const [busy, setBusy] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const finalPrice = discountedPrice(product.price, product.discountPercent);

  function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault();

    if (!session) {
      router.push(`/login?next=/products/${product.id}`);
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
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{
          duration: 0.4,
          delay: Math.min(index * 0.05, 0.3),
        }}
        whileHover={{ y: -4 }}
        className="h-full"
      >
        <Link
          href={`/products/${product.id}`}
          className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card transition-all duration-300 hover:border-primary/50 hover:shadow-lg hover:shadow-black/5"
        >
          {/* Editorial Image Area */}
          <div className="relative aspect-[5/4] overflow-hidden bg-canvas p-2">
            <div className="relative h-full w-full overflow-hidden rounded-lg">
              <SafeImage
                src={product.thumbnail}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                fallback={
                  <div className="grid h-full w-full place-items-center bg-canvas text-4xl font-bold text-primary/40">
                    {product.name.charAt(0).toUpperCase()}
                  </div>
                }
              />

              {/* Product Number */}
              <span className="absolute bottom-3 left-3 font-mono text-[10px] font-semibold tracking-[0.2em] text-white drop-shadow-md">
                NO. {String(index + 1).padStart(2, "0")}
              </span>

              {/* Discount */}
              {product.discountPercent > 0 && (
                <span className="absolute right-3 top-3 rounded-full bg-card px-3 py-1 font-mono text-[10px] font-bold text-primary shadow-sm">
                  -{product.discountPercent}%
                </span>
              )}
            </div>

            {/* Floating Wishlist */}
            <button
              onClick={toggleWishlist}
              aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
              className="absolute bottom-5 right-5 z-10 grid h-10 w-10 place-items-center rounded-full bg-card text-ink shadow-md transition-all duration-300 hover:scale-110 hover:text-destructive"
            >
              <Heart
                className={cn(
                  "h-[17px] w-[17px] transition-colors",
                  saved && "fill-destructive text-destructive"
                )}
              />
            </button>
          </div>

          {/* Editorial Details */}
          <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
            {/* Category & Rating */}
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">
                {product.category}
              </span>

              <span className="flex items-center gap-1 text-xs text-body">
                <Star className="h-3 w-3 fill-orange text-orange" />
                <span className="font-mono">
                  {product.averageRating?.toFixed(1) || "New"}
                </span>
              </span>
            </div>

            {/* Name */}
            <h3 className="mt-3 line-clamp-2 min-h-[3rem] text-lg font-semibold leading-snug tracking-tight text-ink transition-colors group-hover:text-primary">
              {product.name}
            </h3>

            {/* Price & CTA */}
            <div className="mt-auto flex items-end justify-between gap-3 border-t border-line pt-4">
              <div className="min-w-0">
                <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-body">
                  Price
                </p>

                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-lg font-bold text-ink">
                    ${finalPrice.toFixed(2)}
                  </span>

                  {product.discountPercent > 0 && (
                    <span className="font-mono text-xs text-body line-through">
                      ${product.price.toFixed(2)}
                    </span>
                  )}
                </div>
              </div>

              {/* Arrow CTA */}
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-ink transition-all duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <ArrowUpRight className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </Link>
      </motion.div>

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






