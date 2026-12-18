"use client";

// AIRecommender — query box that asks the Express AI endpoint for matching products.
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { apiPost } from "@/lib/api";
import { Loading, ErrorBox } from "@/components/status";
import ProductCard from "@/components/product-card";
import type { Product } from "@/lib/types";

export default function AIRecommender() {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function run() {
    if (!query.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiPost<{ products: Product[] }>("/api/ai/recommend", { query: query.trim() });
      setProducts(res.products);
    } catch (err) {
      setError((err as Error).message);
      setProducts(null);
    } finally {
      setLoading(false);
    }
  }

  function ask(e: React.FormEvent) {
    e.preventDefault();
    void run();
  }

  return (
    <section className="rounded-2xl border bg-gradient-to-br from-primary/10 to-background p-6 sm:p-8">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="h-3.5 w-3.5" /> AI Recommender
        </span>
        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">Not sure what you need? Ask the AI.</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Describe your project and we&apos;ll pick matching products from our catalog.
        </p>

        <form onSubmit={ask} className="mt-5 flex flex-col gap-2 sm:flex-row">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. minimalist landing page template for a coffee shop"
            aria-label="AI search query"
            className="h-12 w-full rounded-full border bg-background px-5 text-sm outline-none ring-primary/40 focus:ring-2"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-12 shrink-0 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Thinking…" : "Recommend"}
          </button>
        </form>
      </div>

      <div className="mt-6">
        {loading && <Loading label="Asking the AI…" />}
        {error && <ErrorBox message={error} onRetry={() => void run()} />}
        <AnimatePresence>
          {products && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
            >
              {products.length === 0 ? (
                <p className="col-span-full text-center text-sm text-muted-foreground">
                  No matching products found — try a different description.
                </p>
              ) : (
                products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
