"use client";

// Wishlist — saved approved products ($addToSet / $pull on the user document).
import { useEffect, useState } from "react";
import ProductCard from "@/components/product-card";
import { ErrorBox } from "@/components/status";
import { ProductGridSkeleton } from "@/components/skeletons";
import { apiGet } from "@/lib/api";
import type { Product } from "@/lib/types";

export default function WishlistPage() {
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

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-2xl font-bold text-ink">My wishlist</h1>
        <p className="mt-1 text-sm text-body">Saved products you can come back to any time.</p>
      </div>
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
    </div>
  );
}
