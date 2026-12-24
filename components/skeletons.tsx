// Skeletons — shimmering placeholders that mirror the real layout of each page,
// so loading states look like the content that is about to appear instead of a
// bare "Loading…" spinner. Built on the shared <Skeleton> primitive, which
// already carries `animate-pulse`; colors are overridden with design tokens so
// every placeholder reads correctly in light AND dark mode.
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Product cards (home, explore, wishlist)
// ---------------------------------------------------------------------------

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-line bg-card">
      {/* Thumbnail — same 8:5 box as the real card */}
      <Skeleton className="aspect-[8/5] w-full rounded-none bg-canvas" />

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-3 w-20 rounded-sm" />
          <Skeleton className="h-3 w-8 rounded-sm" />
        </div>
        {/* Two-line title */}
        <Skeleton className="h-4 w-full rounded-sm" />
        <Skeleton className="h-4 w-3/4 rounded-sm" />
        <Skeleton className="mt-auto h-4 w-24 rounded-sm" />
        {/* "View Details" CTA */}
        <Skeleton className="h-7 w-full rounded-md" />
      </div>
    </div>
  );
}

// Grid of placeholder cards. `className` replaces the default grid classes so
// each page can reuse the exact columns of its real product grid.
export function ProductGridSkeleton({
  count = 6,
  className = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Product detail
// ---------------------------------------------------------------------------

export function ProductDetailSkeleton() {
  return (
    <div className="bg-canvas">
      {/* Breadcrumb bar */}
      <div className="border-b border-line bg-canvas px-5 py-3 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <Skeleton className="h-3 w-48 rounded-sm" />
        </div>
      </div>

      <section className="px-5 py-10 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          {/* Left: media + description */}
          <div className="space-y-6">
            <Skeleton className="aspect-[705/442] w-full rounded-lg bg-canvas" />
            <div className="rounded-lg border border-line bg-card p-6">
              <Skeleton className="h-6 w-48 rounded-sm" />
              <div className="mt-4 space-y-2">
                <Skeleton className="h-4 w-full rounded-sm" />
                <Skeleton className="h-4 w-full rounded-sm" />
                <Skeleton className="h-4 w-5/6 rounded-sm" />
                <Skeleton className="h-4 w-2/3 rounded-sm" />
              </div>
            </div>
          </div>

          {/* Right: purchase panel */}
          <div className="space-y-5 lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-lg border border-line bg-card p-6">
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-24 rounded-sm" />
                <Skeleton className="h-5 w-16 rounded-sm" />
              </div>
              <Skeleton className="mt-4 h-7 w-full rounded-sm" />
              <Skeleton className="mt-4 h-8 w-32 rounded-sm" />
              {/* Order summary rows */}
              <div className="mt-5 space-y-3 rounded-md bg-canvas p-4">
                <Skeleton className="h-4 w-full rounded-sm" />
                <Skeleton className="h-4 w-full rounded-sm" />
                <Skeleton className="h-5 w-1/2 rounded-sm" />
              </div>
              {/* Action buttons */}
              <div className="mt-5 space-y-2.5">
                <Skeleton className="h-12 w-full rounded-md" />
                <Skeleton className="h-11 w-full rounded-md" />
                <Skeleton className="h-9 w-full rounded-sm" />
              </div>
            </div>

            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard KPI tiles + charts
// ---------------------------------------------------------------------------

export function StatCardSkeleton() {
  return (
    <div className="rounded-lg border border-line bg-card p-6">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-3 w-24 rounded-sm" />
        <Skeleton className="h-5 w-5 rounded-sm" />
      </div>
      <Skeleton className="mt-3 h-7 w-32 rounded-sm" />
      <Skeleton className="mt-2 h-3 w-40 rounded-sm" />
    </div>
  );
}

// `className` replaces the default columns so a dashboard can reuse the exact
// grid of its real stat tiles.
export function StatsGridSkeleton({
  count = 4,
  className = "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
}: {
  count?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ChartCardSkeleton({ className }: { className?: string }) {
  return (
    <section className={cn("rounded-lg border border-line bg-card p-6", className)}>
      <Skeleton className="h-5 w-52 rounded-sm" />
      <Skeleton className="mt-2 h-3 w-72 max-w-full rounded-sm" />
      {/* Plot area — same 280px height as the real charts */}
      <Skeleton className="mt-6 h-[280px] w-full rounded-lg bg-canvas" />
    </section>
  );
}

// ---------------------------------------------------------------------------
// Dashboard tables (orders, products, users, reviews, coupons, sales, …)
// ---------------------------------------------------------------------------

export function TableSkeleton({
  rows = 6,
  columns = 4,
  className,
}: {
  rows?: number;
  columns?: number;
  className?: string;
}) {
  return (
    <div className={cn("overflow-x-auto rounded-lg border border-line bg-card", className)}>
      <table className="w-full min-w-[640px] border-collapse">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, i) => (
              <th
                key={i}
                className="border-b border-line bg-canvas px-4 py-3 text-left"
              >
                <Skeleton className="h-3 w-20 rounded-sm" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, r) => (
            <tr key={r} className="border-t border-line">
              {Array.from({ length: columns }).map((_, c) => (
                <td key={c} className="px-4 py-3">
                  <Skeleton
                    className={cn(
                      "h-4 rounded-sm",
                      // First column is usually the identifier — keep it short.
                      c === 0 ? "w-20" : "w-28"
                    )}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard overview (buyer / seller / admin) — header, KPIs, charts, table
// ---------------------------------------------------------------------------

export function DashboardSkeleton({ heading = true }: { heading?: boolean }) {
  return (
    <div className="space-y-6">
      {heading && (
        <div className="space-y-2">
          <Skeleton className="h-7 w-56 max-w-full rounded-sm" />
          <Skeleton className="h-4 w-80 max-w-full rounded-sm" />
        </div>
      )}
      <StatsGridSkeleton />
      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
      <TableSkeleton rows={5} columns={5} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard list pages — heading, optional KPI row, then the table
// ---------------------------------------------------------------------------

export function ListPageSkeleton({
  stats = 0,
  columns = 5,
  rows = 6,
  heading = true,
}: {
  stats?: number;
  columns?: number;
  rows?: number;
  heading?: boolean;
}) {
  return (
    <div className="space-y-4">
      {heading && (
        <div className="space-y-2">
          <Skeleton className="h-7 w-52 max-w-full rounded-sm" />
          <Skeleton className="h-4 w-80 max-w-full rounded-sm" />
        </div>
      )}
      {stats > 0 && (
        <StatsGridSkeleton
          count={stats}
          className={
            stats === 3
              ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          }
        />
      )}
      <TableSkeleton rows={rows} columns={columns} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Profile page (avatar + form fields)
// ---------------------------------------------------------------------------

export function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      {/* Cover / header band */}
      <div className="rounded-lg border border-line bg-card p-6">
        <div className="flex flex-wrap items-center gap-4">
          <Skeleton className="h-20 w-20 rounded-md" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-5 w-48 rounded-sm" />
            <Skeleton className="h-3 w-64 max-w-full rounded-sm" />
          </div>
          <Skeleton className="h-10 w-32 rounded-md" />
        </div>
      </div>

      {/* Form fields */}
      <div className="rounded-lg border border-line bg-card p-6">
        <Skeleton className="h-5 w-40 rounded-sm" />
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-sm" />
              <Skeleton className="h-10 w-full rounded-md" />
            </div>
          ))}
        </div>
        <Skeleton className="mt-6 h-10 w-36 rounded-md" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Cart / checkout
// ---------------------------------------------------------------------------

export function CartSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-4 rounded-lg border border-line bg-card p-4"
        >
          <Skeleton className="h-16 w-20 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3 rounded-sm" />
            <Skeleton className="h-3 w-1/3 rounded-sm" />
          </div>
          <Skeleton className="h-8 w-20 rounded-md" />
        </div>
      ))}
    </div>
  );
}

// The sticky order-summary panel shared by cart and checkout.
export function OrderSummarySkeleton() {
  return (
    <div className="rounded-lg border border-line bg-card p-5">
      <Skeleton className="h-5 w-36 rounded-sm" />
      <div className="mt-4 space-y-3">
        <Skeleton className="h-4 w-full rounded-sm" />
        <Skeleton className="h-4 w-full rounded-sm" />
        <Skeleton className="h-4 w-2/3 rounded-sm" />
      </div>
      <Skeleton className="mt-4 h-px w-full rounded-sm" />
      <Skeleton className="mt-4 h-6 w-32 rounded-sm" />
      <Skeleton className="mt-4 h-11 w-full rounded-md" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
// Home page — hero + first content bands
// ---------------------------------------------------------------------------

export function HomeSkeleton() {
  return (
    <div>
      {/* Hero: badge, headline, search bar, CTAs */}
      <section className="border-b border-line bg-canvas px-5 py-16 sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-5 text-center">
          <Skeleton className="h-6 w-72 max-w-full rounded-full" />
          <Skeleton className="h-20 w-full max-w-2xl rounded-sm" />
          <Skeleton className="h-12 w-full max-w-lg rounded-2xl" />
          <div className="flex gap-3">
            <Skeleton className="h-11 w-48 rounded-lg" />
            <Skeleton className="h-11 w-44 rounded-lg" />
          </div>
        </div>
      </section>

      {/* Featured products */}
      <section className="border-b border-line bg-card px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl space-y-8">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64 max-w-full rounded-sm" />
            <Skeleton className="h-4 w-96 max-w-full rounded-sm" />
          </div>
          <ProductGridSkeleton count={3} />
        </div>
      </section>

      {/* Trending ranked list */}
      <section className="border-b border-line bg-canvas px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl space-y-4">
          <Skeleton className="h-8 w-56 rounded-sm" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 rounded-lg border border-line bg-card p-4">
              <Skeleton className="h-10 w-10 rounded-md" />
              <div className="min-w-0 flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2 rounded-sm" />
                <Skeleton className="h-3 w-1/4 rounded-sm" />
              </div>
              <Skeleton className="h-9 w-9 rounded-md" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Whole-page skeletons used by route `loading.tsx` files
// ---------------------------------------------------------------------------

// Explore — header band, filter sidebar and results grid.
export function ExploreSkeleton() {  return (
    <div className="bg-canvas">
      <section className="border-b border-line bg-canvas px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <Skeleton className="h-9 w-72 max-w-full rounded-sm" />
            <Skeleton className="h-4 w-96 max-w-full rounded-sm" />
          </div>
          <Skeleton className="h-10 w-full rounded-md lg:max-w-md" />
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid gap-6 lg:grid-cols-[284px_minmax(0,1fr)]">
          <Skeleton className="h-[420px] rounded-lg" />
          <ProductGridSkeleton count={6} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3" />
        </div>
      </div>
    </div>
  );
}

// Forms (become-a-seller, new product, reviews)
// ---------------------------------------------------------------------------

export function FormSkeleton({ fields = 6, className }: { fields?: number; className?: string }) {
  return (
    <div className={cn("space-y-5", className)}>
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-3 w-28 rounded-sm" />
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      ))}
      <Skeleton className="h-10 w-40 rounded-md" />
    </div>
  );
}
