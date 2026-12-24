"use client";

// Wishlist — the data half of /dashboard/buyer/wishlist: it fetches the saved
// products and renders the grid, skeleton and empty state. The heading lives
// in the Server Component page, so it paints before this widget hydrates.
import { useEffect, useState } from "react";
import ProductCard from "@/components/product-card";
import { ErrorBox } from "@/components/status";
import { ProductGridSkeleton } from "@/components/skeletons";
import { apiGet } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function BuyerWishlist() {
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    apiGet<{ products: Product[] }>("/api/users/me/wishlist")
      .then((d) => alive && setProducts(d.products))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <ErrorBox message={error} />;

  // Fragment, not a wrapper div — the page's `space-y-4` already stacks the
  // heading and the product grid.
  return (
    <>
      {!products ? (
        <ProductGridSkeleton count={6} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3" />
      ) : products.length === 0 ? (
        <p className="rounded-lg border border-line bg-canvas p-8 text-center text-sm text-body">Nothing saved yet — tap the heart on any product to save it.</p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard
              key={p.id}
              product={p}
              index={i}
              inWishlist
              onWishlistChange={(id, added) => {
                if (!added) setProducts((list) => list!.filter((x) => x.id !== id));
              }}
            />
          ))}
        </div>
      )}
    </>
  );
}
