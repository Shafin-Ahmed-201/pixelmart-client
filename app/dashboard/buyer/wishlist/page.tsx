"use client";

// Wishlist — saved approved products ($addToSet / $pull on the user document).
import { useEffect, useState } from "react";
import ProductCard from "@/components/product-card";
import { Loading, ErrorBox } from "@/components/status";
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
  if (!products) return <Loading label="Loading wishlist…" />;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">My wishlist</h1>
      {products.length === 0 ? (
        <p className="text-muted-foreground">Nothing saved yet — tap the heart on any product to save it.</p>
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
