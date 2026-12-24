// Explore — search, filters, sorting and pagination driven by the URL query string,
// so results are shareable and the back button works.
//
// Server Component: `searchParams` is read on the server, the catalog is fetched
// there (always fresh — `serverGet` defaults to `cache: "no-store"`), and only the
// interactive controls ship to the browser as small client islands.
import SearchBar from "@/components/search-bar";
import ProductCard from "@/components/product-card";
import AIRecommender from "@/components/ai-recommender";
import { ErrorRetry } from "@/components/status";
import {
  ExploreFilters,
  ExplorePagination,
  ExploreSort,
} from "@/components/explore-controls";
import { serverGet } from "@/lib/server-api";
import type { Paged, Product } from "@/lib/types";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const pageSize = 12;

// Query values arrive as string | string[] | undefined — always use the first one.
function one(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value || "";
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  // Read all state from the URL.
  const search = one(params.search);
  const category = one(params.category);
  const fileType = one(params.fileType);
  const minPrice = one(params.minPrice);
  const maxPrice = one(params.maxPrice);
  const rating = one(params.rating);
  const sort = one(params.sort);
  const page = Math.max(1, Number(one(params.page)) || 1);

  // Build the API query from the filters that are set.
  const query = new URLSearchParams();
  const setIf = (key: string, value: string) => {
    if (value) query.set(key, value);
  };
  setIf("search", search);
  setIf("category", category);
  setIf("fileType", fileType);
  setIf("minPrice", minPrice);
  setIf("maxPrice", maxPrice);
  setIf("rating", rating);
  setIf("sort", sort);
  query.set("limit", String(pageSize));
  query.set("page", String(page));

  let data: Paged<Product> | null = null;
  let error = "";
  try {
    data = await serverGet<Paged<Product>>(`/api/products?${query}`);
  } catch (err) {
    error = (err as Error).message;
  }

  const total = data?.totalCount ?? 0;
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
          <ExploreFilters />

          {/* Results */}
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
              <p className="font-mono text-xs text-body">
                {data
                  ? `Showing ${from}–${to} of ${total} approved products · Page ${data.currentPage} of ${Math.max(data.totalPages, 1)}`
                  : "No products to show."}
              </p>
              <ExploreSort />
            </div>

            {error && <ErrorRetry message={error} />}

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
              <ExplorePagination page={page} totalPages={data.totalPages} />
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
