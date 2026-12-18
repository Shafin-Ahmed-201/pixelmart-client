"use client";

// Explore — search, filters, sorting and pagination driven by the URL query string,
// so results are shareable and the back button works.
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SearchBar from "@/components/search-bar";
import ProductCard from "@/components/product-card";
import AIRecommender from "@/components/ai-recommender";
import { Loading, ErrorBox } from "@/components/status";
import { apiGet } from "@/lib/api";
import type { Paged, Product } from "@/lib/types";

const categories = ["", "Templates", "Icons", "Ebooks", "Presets", "Graphics", "Audio", "Software", "Courses"];
const fileTypes = ["", "PDF", "PNG", "SVG", "PSD", "ZIP", "MP3", "MP4", "EPUB"];
const sorts = [
  { value: "", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "best_selling", label: "Best Selling" },
  { value: "newest", label: "Newest" },
];

function ExploreContent() {
  const router = useRouter();
  const params = useSearchParams();

  // Read all state from the URL.
  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const fileType = params.get("fileType") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const rating = params.get("rating") || "";
  const sort = params.get("sort") || "";
  const page = Number(params.get("page") || 1);

  const [data, setData] = useState<Paged<Product> | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  // Merge a patch of filters into the URL (resetting to page 1 unless told otherwise).
  const setParams = useCallback(
    (patch: Record<string, string>, keepPage = false) => {
      const next = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      if (!keepPage) next.delete("page");
      router.push(`/explore${next.toString() ? `?${next}` : ""}`, { scroll: false });
    },
    [params, router]
  );

  useEffect(() => {
    let alive = true;
    setError("");
    const query = new URLSearchParams(params.toString());
    if (!query.get("limit")) query.set("limit", "12");
    apiGet<Paged<Product>>(`/api/products?${query}`)
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [params, reload]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10">
      <div className="space-y-4">
        <div>
          <h1 className="text-3xl font-bold">Explore products</h1>
          <p className="text-sm text-muted-foreground">
            {data ? `${data.totalCount} product${data.totalCount === 1 ? "" : "s"} found` : "Search the whole marketplace"}
          </p>
        </div>
        <SearchBar initial={search} />
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-xl border bg-card p-4 sm:grid-cols-2 lg:grid-cols-6">
        <select
          aria-label="Category"
          value={category}
          onChange={(e) => setParams({ category: e.target.value })}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        >
          {categories.map((c) => (
            <option key={c} value={c}>{c || "All categories"}</option>
          ))}
        </select>
        <select
          aria-label="File type"
          value={fileType}
          onChange={(e) => setParams({ fileType: e.target.value })}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        >
          {fileTypes.map((f) => (
            <option key={f} value={f}>{f || "Any file type"}</option>
          ))}
        </select>
        <input
          aria-label="Min price"
          type="number"
          min={0}
          placeholder="Min $"
          value={minPrice}
          onChange={(e) => setParams({ minPrice: e.target.value }, true)}
          onKeyDown={(e) => e.key === "Enter" && setParams({ minPrice: (e.target as HTMLInputElement).value })}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        />
        <input
          aria-label="Max price"
          type="number"
          min={0}
          placeholder="Max $"
          value={maxPrice}
          onChange={(e) => setParams({ maxPrice: e.target.value }, true)}
          onKeyDown={(e) => e.key === "Enter" && setParams({ maxPrice: (e.target as HTMLInputElement).value })}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        />
        <select
          aria-label="Minimum rating"
          value={rating}
          onChange={(e) => setParams({ rating: e.target.value })}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        >
          <option value="">Any rating</option>
          <option value="3">3★ &amp; up</option>
          <option value="4">4★ &amp; up</option>
          <option value="4.5">4.5★ &amp; up</option>
        </select>
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => setParams({ sort: e.target.value })}
          className="h-10 rounded-md border bg-background px-3 text-sm"
        >
          {sorts.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </div>

      {error && <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />}
      {!error && !data && <Loading label="Loading products…" />}

      {data && data.products && data.products.length === 0 && (
        <p className="py-16 text-center text-muted-foreground">No products match your filters.</p>
      )}

      {/* Results */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {data?.products?.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>

      {/* Pagination (same page/limit shape reused on admin dashboards) */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => setParams({ page: String(page - 1) }, true)}
            className="rounded-md border px-4 py-2 text-sm disabled:opacity-40"
          >
            Previous
          </button>
          <span className="px-2 text-sm text-muted-foreground">
            Page {data.currentPage} of {data.totalPages}
          </span>
          <button
            disabled={page >= data.totalPages}
            onClick={() => setParams({ page: String(page + 1) }, true)}
            className="rounded-md border px-4 py-2 text-sm disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      <AIRecommender />
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<Loading label="Loading explore…" />}>
      <ExploreContent />
    </Suspense>
  );
}
