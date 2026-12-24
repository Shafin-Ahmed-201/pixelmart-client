"use client";

// Explore controls — the filter sidebar, the sort dropdown and the pagination
// buttons. Each one only pushes a new URL; the Explore Server Component then
// re-renders with fresh results, so the state lives in the address bar (shareable
// links, working back button) exactly as before.
import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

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

// Merge a patch of filters into the URL (resetting to page 1 unless told otherwise).
function useSetParams() {
  const router = useRouter();
  const params = useSearchParams();
  return useCallback(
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
}

// Filters sidebar — category, price range, minimum rating and file type.
export function ExploreFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const setParams = useSetParams();

  const category = params.get("category") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const rating = params.get("rating") || "";
  const fileType = params.get("fileType") || "";

  // Price fields keep a local copy so typing doesn't push a new URL (and fire a
  // fetch) on every keystroke — the URL updates once the user stops typing.
  const [minPriceInput, setMinPriceInput] = useState(minPrice);
  const [maxPriceInput, setMaxPriceInput] = useState(maxPrice);

  // Stay in sync when the URL changes elsewhere (Reset all, back button).
  useEffect(() => setMinPriceInput(minPrice), [minPrice]);
  useEffect(() => setMaxPriceInput(maxPrice), [maxPrice]);

  // Debounced apply — the effect re-arms on every keystroke and only pushes
  // the URL once nothing has changed for 450ms.
  useEffect(() => {
    if (minPriceInput === minPrice && maxPriceInput === maxPrice) return;
    const timer = setTimeout(() => {
      setParams({ minPrice: minPriceInput, maxPrice: maxPriceInput });
    }, 450);
    return () => clearTimeout(timer);
  }, [minPriceInput, maxPriceInput, minPrice, maxPrice, setParams]);

  return (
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
  );
}

// Sort dropdown — sits at the right end of the results header row.
export function ExploreSort() {
  const params = useSearchParams();
  const setParams = useSetParams();
  const sort = params.get("sort") || "";

  return (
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
  );
}

// Pagination (same page/limit shape reused on admin dashboards).
export function ExplorePagination({ page, totalPages }: { page: number; totalPages: number }) {
  const setParams = useSetParams();

  if (totalPages <= 1) return null;

  return (
    <div className="mt-8 flex items-center justify-center gap-3">
      <button
        disabled={page <= 1}
        onClick={() => setParams({ page: String(page - 1) }, true)}
        className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
      >
        Previous
      </button>
      <span className="font-mono text-xs text-body">
        Page {page} of {totalPages}
      </span>
      <button
        disabled={page >= totalPages}
        onClick={() => setParams({ page: String(page + 1) }, true)}
        className="rounded-md border border-line bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-canvas disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
