"use client";

// Explore — search, filters, sorting and pagination driven by the URL query string,
// so results are shareable and the back button works.
import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SearchBar from "@/components/search-bar";
import ProductCard from "@/components/product-card";
import AIRecommender from "@/components/ai-recommender";
import { ErrorBox } from "@/components/status";
import { ProductGridSkeleton, ExploreSkeleton } from "@/components/skeletons";
import { apiGet } from "@/lib/api";
import type { Paged, Product } from "@/lib/types";

const categories = ["", "Templates", "Icons", "Ebooks", "Presets", "Graphics", "Audio", "Software", "Courses"];
const fileTypes = ["", "PDF", "PNG", "SVG", "PSD", "ZIP", "MP3", "MP4", "EPUB"];
const sorts = [
  { value: "", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "best_selling", label: "Best Selling" },
];

const fieldClass =
  "h-10 w-full rounded-md border border-line bg-card px-3 text-sm text-ink outline-none transition focus:border-primary placeholder:text-placeholder";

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

  // Price fields keep a local copy so typing doesn't push a new URL (and fire a
  // fetch) on every keystroke — the URL updates once the user stops typing.
  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);

  // Stay in sync when the URL changes elsewhere (Reset all, back button).
  useEffect(() => setMinPriceInput(minPrice), [minPrice]);
  useEffect(() => setMaxPriceInput(maxPrice), [maxPrice]);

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

  // Debounced apply — the effect re-arms on every keystroke and only pushes
  // the URL once nothing has changed for 450ms.
  useEffect(() => {
    if (minPriceInput === minPrice && maxPriceInput === maxPrice) return;
    const timer = setTimeout(() => {
      setParams({ minPrice: minPriceInput, maxPrice: maxPriceInput });
    }, 450);
    return () => clearTimeout(timer);
  }, [minPriceInput, maxPriceInput, minPrice, maxPrice, setParams]);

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

  const total = data?.totalCount ?? 0;
  const pageSize = 12;
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className="bg-canvas">
      {/* Catalog header band */}
      <section className="border-b border-line bg-canvas px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
              Explore Products
            </h1>
            <p className="mt-2 max-w-xl text-sm text-body">
              Browse approved digital assets by category, price range, rating, and file format.
            </p>
          </div>
          <div className="w-full lg:max-w-md">
            <SearchBar initial={search} />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[284px_minmax(0,1fr)]">
          {/* Filters sidebar */}
          <aside className="h-fit rounded-lg border border-line bg-card p-5 lg:sticky lg:top-20">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <h2 className="text-base font-bold text-ink">Filters</h2>
              <button
                onClick={() => router.push("/explore")}
                className="text-xs font-semibold text-primary hover:underline"
              >
                Reset all
              </button>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <label htmlFor="f-category" className="mb-2 block text-xs font-semibold text-ink">
                  Category
                </label>
                <select
                  id="f-category"
                  value={category}
                  onChange={(e) => setParams({ category: e.target.value })}
                  className={fieldClass}
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c || "All Categories"}</option>
                  ))}
                </select>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold text-ink">Price Range ($)</span>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    aria-label="Minimum price"
                    type="number"
                    min={0}
                    placeholder="Min"
                    value={minPriceInput}
                    onChange={(e) => setMinPriceInput(e.target.value)}
                    className={`${fieldClass} font-mono text-xs`}
                  />
                  <input
                    aria-label="Maximum price"
                    type="number"
                    min={0}
                    placeholder="Max"
                    value={maxPriceInput}
                    onChange={(e) => setMaxPriceInput(e.target.value)}
                    className={`${fieldClass} font-mono text-xs`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="f-rating" className="mb-2 block text-xs font-semibold text-ink">
                  Minimum Rating
                </label>
                <select
                  id="f-rating"
                  value={rating}
                  onChange={(e) => setParams({ rating: e.target.value })}
                  className={fieldClass}
                >
                  <option value="">Any Rating</option>
                  <option value="3">3★ &amp; up</option>
                  <option value="4">4★ &amp; up</option>
                  <option value="4.5">4.5★ &amp; up</option>
                </select>
              </div>

              <div>
                <label htmlFor="f-file" className="mb-2 block text-xs font-semibold text-ink">
                  File Type
                </label>
                <select
                  id="f-file"
                  value={fileType}
                  onChange={(e) => setParams({ fileType: e.target.value })}
                  className={fieldClass}
                >
                  {fileTypes.map((f) => (
                    <option key={f} value={f}>{f || "All File Types"}</option>
                  ))}
                </select>
              </div>
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <p className="font-mono text-xs text-body">
                {data
                  ? `Showing ${from}–${to} of ${total} approved products · Page ${data.currentPage} of ${Math.max(data.totalPages, 1)}`
                  : "Loading approved products…"}
              </p>
              <div className="flex items-center gap-2">
                <label htmlFor="f-sort" className="text-xs font-semibold text-body">
                  Sort by:
                </label>
                <select
                  id="f-sort"
                  value={sort}
                  onChange={(e) => setParams({ sort: e.target.value })}
                  className="h-9 rounded-md border border-line bg-card px-3 text-xs font-semibold text-ink outline-none transition focus:border-primary"
                >
                  {sorts.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {error && <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />}
            {!error && !data && (
              <ProductGridSkeleton count={6} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" />
            )}

            {data && data.products && data.products.length === 0 && (
              <p className="py-16 text-center text-sm text-body">No products match your filters.</p>
            )}

            {data && (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {data.products?.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
              </div>
            )}

            {/* Pagination (same page/limit shape reused on admin dashboards) */}
            {data && data.totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  disabled={page <= 1}
                  onClick={() => setParams({ page: String(page - 1) }, true)}
                  className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="font-mono text-xs text-body">
                  Page {data.currentPage} of {data.totalPages}
                </span>
                <button
                  disabled={page >= data.totalPages}
                  onClick={() => setParams({ page: String(page + 1) }, true)}
                  className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}

            <div className="mt-10">
              <AIRecommender />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<ExploreSkeleton />}>
      <ExploreContent />
    </Suspense>
  );
}
