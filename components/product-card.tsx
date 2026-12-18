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

  const finalPrice =
    product.discountPercent > 0
      ? Math.round(product.price * (1 - product.discountPercent / 100) * 100) / 100
      : product.price;

  async function toggleWishlist(e: React.MouseEvent) {
    e.preventDefault(); // don't follow the card link
    if (!session) {
      router.push(`/login?next=/products/${product.id}`); // guests go to login first
      return;
    }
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
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
    >
      <Link
        href={`/products/${product.id}`}
        className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-indigo-500/10"
      >
        {/* Thumbnail with fallback gradient so cards never look broken */}
        <div className="relative aspect-video overflow-hidden bg-muted">
          {product.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.thumbnail}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="grid h-full w-full place-items-center bg-gradient-to-br from-indigo-600/20 to-indigo-400/10 text-3xl font-bold text-primary/60">
              {product.name.charAt(0).toUpperCase()}
            </div>
          )}
          {product.discountPercent > 0 && (
            <span className="absolute left-2 top-2 rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 px-2.5 py-1 text-xs font-semibold text-white shadow-sm">
              -{product.discountPercent}%
            </span>
          )}
          <button
            onClick={toggleWishlist}
            aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            className="absolute right-2 top-2 rounded-full bg-background/85 p-2 opacity-90 backdrop-blur transition hover:scale-110"
          >
            <Heart className={cn("h-4 w-4", saved ? "fill-destructive text-destructive" : "text-muted-foreground")} />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
              {product.category}
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {product.averageRating?.toFixed(1) || "New"} ({product.reviewCount || 0})
            </span>
          </div>
          <h3 className="line-clamp-2 font-medium leading-snug group-hover:text-primary">{product.name}</h3>
          <div className="mt-auto flex items-baseline gap-2">
            <span className="text-lg font-bold text-foreground">${finalPrice.toFixed(2)}</span>
            {product.discountPercent > 0 && (
              <span className="text-sm text-muted-foreground line-through">${product.price.toFixed(2)}</span>
            )}
          </div>
          {/* Consistent CTA on every product card */}
          <span className="mt-1 inline-flex items-center justify-center rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-secondary-foreground transition group-hover:bg-primary group-hover:text-primary-foreground">
            View Details
          </span>
        </div>
      </Link>
    </motion.div>
  );
}
