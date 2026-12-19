"use client"

// Home page — hero search, AI finder strip, featured/trending products,
// creators, why-choose, verified reviews, how-it-works and the seller CTA.
import Link from "next/link"
import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { ArrowRight, BadgeCheck, Sparkles, Star } from "lucide-react"
import SearchBar from "@/components/search-bar"
import ProductCard from "@/components/product-card"
import { Loading, ErrorBox } from "@/components/status"
import { apiGet } from "@/lib/api"
import type { HomeData } from "@/lib/types"

// "Why Choose PixelMart" — four promises straight from the design system.
const whyChoose = [
  {
    icon: "shield",
    title: "Secure Purchases",
    text: "Every transaction is server-verified through Stripe or SSLCommerz with protected order history.",
  },
  {
    icon: "download",
    title: "Instant Downloads",
    text: "Access private, signed download packages immediately after checkout from your Buyer Dashboard.",
  },
  {
    icon: "wallet",
    title: "90% Creator Payout",
    text: "Sellers keep 90% of every verified sale with real-time analytics and simple asset management.",
  },
  {
    icon: "specs",
    title: "Transparent Specs",
    text: "Clear file types, exact archive sizes, compatibility tags, and verified buyer-only reviews.",
  },
] as const

const howItWorks = [
  {
    step: "STEP 01",
    title: "Search or Ask AI",
    text: "Filter by category, file format, price, or rating—or use the AI Finder to match your exact stack.",
  },
  {
    step: "STEP 02",
    title: "Verified Checkout",
    text: "Review your order summary, apply eligible discounts, and complete payment via Stripe or SSLCommerz.",
  },
  {
    step: "STEP 03",
    title: "Instant Access",
    text: "Download your files anytime from your Buyer Dashboard and leave a verified review.",
  },
]

const finderPrompts = [
  { label: '"Launching a B2B SaaS in Next.js"', query: "Next.js SaaS starter" },
  { label: '"Seed round deck & brand icons"', query: "pitch deck icons" },
  { label: '"Design system handbook & tokens"', query: "design system handbook" },
]

// Small stroke icons for the "why choose" cards (kept dependency-free).
function FeatureIcon({ name }: { name: string }) {
  const common = { className: "h-6 w-6", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true }
  if (name === "shield")
    return (
      <svg {...common}>
        <path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    )
  if (name === "download")
    return (
      <svg {...common}>
        <path d="M12 4v11" />
        <path d="M8 11l4 4 4-4" />
        <path d="M5 19h14" />
      </svg>
    )
  if (name === "wallet")
    return (
      <svg {...common}>
        <rect x="3" y="6" width="18" height="13" rx="2" />
        <path d="M3 10h18" />
        <circle cx="17" cy="14.5" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    )
  return (
    <svg {...common}>
      <path d="M4 7h16M4 12h10M4 17h7" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  )
}

export default function HomePage() {
  const [data, setData] = useState<HomeData | null>(null)
  const [error, setError] = useState("")
  const [reload, setReload] = useState(0)

  useEffect(() => {
    let alive = true
    setError("")
    apiGet<HomeData>("/api/home")
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError((e as Error).message))
    return () => {
      alive = false
    }
  }, [reload])

  if (error)
    return (
      <div className="py-16">
        <ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} />
      </div>
    )
  if (!data) return <Loading label="Loading PixelMart…" />

  const sectionAnim = {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.4 },
  }

  // Four asset-type tiles for the hero mosaic, driven by real products.
  const mosaic = data.featured.slice(0, 4)

  return (
    <div>
      {/* Hero — asymmetric showcase: copy + search on the left, 2x2 asset mosaic on the right */}
      <section className="border-b border-line bg-shell px-5 py-14 sm:px-8 lg:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 rounded-md bg-mint px-3 py-1.5">
              <span className="h-2 w-2 bg-orange" aria-hidden="true" />
              <span className="font-mono text-xs font-medium text-primary">
                1,420+ VERIFIED DIGITAL ASSETS
              </span>
            </span>

            <h1 className="mt-6 max-w-xl font-heading text-[clamp(2.25rem,5vw,3.25rem)] font-bold leading-[1.08] tracking-tight text-ink">
              Production-Ready Assets Built by Independent Creators
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-body">
              Discover curated website templates, Figma UI kits, Next.js starter packages,
              vector packs, and technical handbooks—ready for instant download.
            </p>

            <div className="mt-8 max-w-xl">
              <SearchBar />
            </div>

            {/* Popular search chips */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-semibold text-body">Popular:</span>
              {["UI Kits", "Next.js", "Icon Packs", "Pitch Decks"].map((item) => (
                <Link
                  key={item}
                  href={`/explore?search=${encodeURIComponent(item)}`}
                  className="rounded-sm bg-canvas px-3 py-1.5 font-mono text-xs text-ink transition hover:bg-mint hover:text-primary"
                >
                  {item}
                </Link>
              ))}
            </div>

            {/* CTAs */}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/explore"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-dark"
              >
                Explore Products
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Link>
              <Link
                href="/become-a-seller"
                className="inline-flex h-11 items-center gap-2 rounded-md border border-line bg-card px-6 text-sm font-semibold text-ink transition hover:bg-canvas"
              >
                Become a Seller
              </Link>
            </div>
          </motion.div>

          {/* Right column — 2x2 mosaic of asset types */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            {mosaic.map((p) => (
              <Link
                key={p.id}
                href={`/products/${p.id}`}
                className="group overflow-hidden rounded-lg border border-line bg-card"
              >
                <div className="aspect-[29/18] overflow-hidden bg-canvas">
                  {p.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={p.thumbnail}
                      alt={p.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center text-3xl font-bold text-primary/40">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex h-10 items-center justify-between gap-2 px-3">
                  <span className="truncate text-xs font-semibold text-ink">{p.category}</span>
                  <span className="shrink-0 font-mono text-xs text-primary">
                    .{p.fileType?.toUpperCase() || "ZIP"}
                  </span>
                </div>
              </Link>
            ))}
            {mosaic.length === 0 && (
              <div className="grid aspect-[29/18] place-items-center rounded-lg border border-line bg-canvas font-mono text-xs text-body sm:col-span-2">
                New assets loading…
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* AI-Powered Product Discovery Strip */}
      <section className="border-b border-line bg-canvas px-5 py-6 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md bg-primary text-primary-foreground">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-ink">AI Asset Finder</h2>
              <p className="mt-1 text-sm text-body">
                Describe your stack or goal to get tailored marketplace recommendations.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {finderPrompts.map((p) => (
              <Link
                key={p.query}
                href={`/explore?search=${encodeURIComponent(p.query)}`}
                className="rounded-md border border-line bg-card px-4 py-2.5 text-xs font-semibold text-ink transition hover:border-primary hover:text-primary"
              >
                {p.label}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <Section
        title="Featured Products"
        subtitle="Hand-picked, quality-reviewed digital assets ready for commercial projects."
        action="Browse all assets"
      >
        <Grid>
          {data.featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </Grid>
      </Section>

      {/* Trending This Week — ranked list */}
      <Section
        title="Trending This Week"
        subtitle="Most-purchased digital products ranked by verified downloads."
        tint
      >
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.trending.slice(0, 3).map((p, i) => (
            <motion.article
              key={p.id}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.06 }}
              className="flex items-center gap-4 rounded-lg border border-line bg-card p-4"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-md font-mono text-sm font-bold ${
                  i === 0 ? "bg-primary text-primary-foreground" : "bg-mint text-primary"
                }`}
              >
                #{i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-bold text-ink">{p.name}</h3>
                <p className="mt-0.5 font-mono text-xs text-body">
                  {p.totalSales || 0} sales · ${p.price.toFixed(2)}
                </p>
              </div>
              <Link
                href={`/products/${p.id}`}
                aria-label={`View ${p.name}`}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line text-ink transition hover:bg-mint"
              >
                <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
              </Link>
            </motion.article>
          ))}
        </div>
      </Section>

      {/* Featured Creators */}
      <Section
        title="Featured Creators"
        subtitle="Independent designers and engineers publishing top-rated digital goods."
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.creators.map((c, i) => (
            <motion.div
              key={c.sellerId}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.06 }}
            >
              <div className="flex h-full items-start gap-4 rounded-lg border border-line bg-card p-5 transition-colors hover:border-primary">
                <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-md border border-line bg-canvas font-mono text-lg font-bold text-primary">
                  {c.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    c.name?.charAt(0).toUpperCase() || "S"
                  )}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-base font-bold text-ink">{c.name}</h3>
                    <BadgeCheck className="h-4 w-4 shrink-0 text-primary" aria-label="Verified creator" />
                  </div>
                  <p className="mt-1 truncate text-sm text-body">
                    {c.productCount} products · {c.totalSales} sales
                  </p>
                  <p className="mt-1 flex items-center gap-1 font-mono text-xs text-primary">
                    <Star className="h-3.5 w-3.5 fill-orange text-orange" aria-hidden="true" />
                    {c.avgRating?.toFixed(1) || "—"}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Why Choose PixelMart */}
      <Section
        title="Why Choose PixelMart"
        subtitle="Built for reliable commercial licensing, instant file delivery, and fair creator payouts."
        tint
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyChoose.map((item, i) => (
            <motion.div
              key={item.title}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.07 }}
            >
              <div className="h-full rounded-lg border border-line bg-card p-6">
                <span className="text-primary">
                  <FeatureIcon name={item.icon} />
                </span>
                <h3 className="mt-4 text-base font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-body">{item.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Verified Buyer Reviews */}
      <Section
        title="Verified Buyer Reviews"
        subtitle="Feedback submitted exclusively by customers who purchased and downloaded each asset."
      >
        <div className="grid gap-5 md:grid-cols-2">
          {data.reviews.map((r, i) => (
            <motion.figure
              key={r.id}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.06 }}
            >
              <blockquote className="h-full rounded-lg border border-line bg-card p-5">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, s) => (
                      <Star
                        key={s}
                        className={`h-4 w-4 ${
                          s < r.rating ? "fill-orange text-orange" : "text-line"
                        }`}
                      />
                    ))}
                  </span>
                  <span className="font-mono text-xs text-ink">{r.rating.toFixed(1)}</span>
                </div>
                <p className="text-sm leading-relaxed text-ink">
                  “{r.comment || "Great product, fast delivery!"}”
                </p>
                <figcaption className="mt-4 flex items-center gap-2">
                  <span className="text-sm font-semibold text-ink">
                    {r.buyerName || "Buyer"}
                  </span>
                  <span className="font-mono text-xs text-body">Verified Buyer</span>
                </figcaption>
              </blockquote>
            </motion.figure>
          ))}
        </div>
      </Section>

      {/* Recently Added */}
      <Section
        title="Recently Added"
        subtitle="Fresh uploads from sellers, approved and ready to download."
        tint
      >
        <Grid>
          {data.recent.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </Grid>
      </Section>

      {/* How It Works */}
      <Section
        title="How It Works"
        subtitle="From discovery to production in three straightforward steps."
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {howItWorks.map((s, i) => (
            <motion.div
              key={s.step}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.07 }}
            >
              <div className="h-full rounded-lg border border-line bg-card p-6">
                <p className="font-mono text-sm font-bold text-primary">{s.step}</p>
                <h3 className="mt-3 text-xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-body">{s.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Become a Seller CTA */}
      <section className="bg-primary px-5 py-16 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <motion.div {...sectionAnim} className="max-w-2xl">
            <h2 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-primary-foreground">
              Publish Your Digital Products on PixelMart
            </h2>
            <p className="mt-4 text-base leading-relaxed text-aqua">
              Apply to become a verified creator, upload templates or code packages with
              private file storage, and keep 90% of every sale.
            </p>
          </motion.div>
          <Link
            href="/become-a-seller"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-md bg-card px-6 text-sm font-semibold text-primary transition hover:bg-canvas"
          >
            Apply as a Seller
            <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  )
}

// Section header — `tint` alternates the band background between #FFFFFF and #F6F2F7.
function Section({
  title,
  subtitle,
  action,
  tint = false,
  children,
}: {
  title: string
  subtitle?: string
  action?: string
  tint?: boolean
  children: React.ReactNode
}) {
  return (
    <section
      className={`border-b border-line px-5 py-16 sm:px-8 ${tint ? "bg-canvas" : "bg-card"}`}
    >
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] font-bold leading-tight text-ink">
              {title}
            </h2>
            {subtitle && <p className="mt-2 max-w-2xl text-sm text-body">{subtitle}</p>}
          </div>
          {action && (
            <Link
              href="/explore"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              {action}
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          )}
        </div>
        {children}
      </div>
    </section>
  )
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
}
