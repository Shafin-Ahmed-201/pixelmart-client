// Home page — hero search, AI finder strip, featured/trending products,
// creators, why-choose, verified reviews, how-it-works and the seller CTA.
//
// Server Component: the marketplace data is fetched on the server (revalidated
// every minute) and only the interactive islands — search, carousels, product
// cards and the motion wrappers — ship to the browser.
import Link from "next/link"
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react"
import SearchBar from "@/components/search-bar"
import ProductCard from "@/components/product-card"
import SafeImage from "@/components/safe-image"
import { ErrorRetry } from "@/components/status"
import { MotionArticle, MotionDiv } from "@/components/framer"
import CreatorsCarousel from "@/components/home/creators-carousel"
import ReviewsCarousel from "@/components/home/reviews-carousel"
import { serverGet } from "@/lib/server-api"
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
  {
    label: '"Design system handbook & tokens"',
    query: "design system handbook",
  },
]

// Small stroke icons for the "why choose" cards (kept dependency-free).
function FeatureIcon({ name }: { name: string }) {
  const common = {
    className: "h-6 w-6",
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  }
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

export default async function HomePage() {
  // Featured/trending/creators/reviews change slowly — refresh every minute.
  let data: HomeData
  try {
    data = await serverGet<HomeData>("/api/home", { revalidate: 60 })
  } catch (err) {
    return (
      <div className="py-16">
        <ErrorRetry message={(err as Error).message} />
      </div>
    )
  }

  const sectionAnim = {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.4 },
  }

  // Four asset-type tiles for the hero mosaic, driven by real products.
  const mosaic = data.featured.slice(0, 4)

  const galleryItems = mosaic.length ? [...mosaic, ...mosaic, ...mosaic] : []

  return (
    <div>
      {/* Hero — asymmetric showcase: copy + search on the left, 2x2 asset mosaic on the right */}

      {/* PixelMart Hero */}
      <section className="relative isolate min-h-[720px] overflow-hidden bg-shell px-5 pt-16 pb-0 text-ink transition-colors sm:px-8 sm:pt-20 lg:min-h-[780px]">
        {/* Background glow */}
        <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute top-[-250px] left-1/2 h-[550px] w-[800px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]" />
          <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-primary/5 blur-[100px]" />
        </div>

        {/* Main content */}
        <MotionDiv
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-20 mx-auto flex max-w-4xl flex-col items-center text-center"
        >
          {/* Announcement */}
          <Link
            href="/explore"
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-line bg-card px-4 py-2 text-xs font-medium text-body shadow-sm transition hover:border-primary/50"
          >
            <span className="h-2 w-2 rounded-full bg-primary" />
            Discover resources made by independent creators
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>

          {/* Heading */}
          <h1 className="max-w-4xl text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.98] font-black tracking-[-0.055em] text-ink">
            Everything you need
            <span className="block">
              to create{" "}
              <span className="font-serif font-medium text-primary italic">
                something great.
              </span>
            </span>
          </h1>

          <p className="mt-6 max-w-xl text-sm leading-7 text-body sm:text-base">
            Discover premium digital assets, creative templates, UI kits,
            graphics and resources to turn your ideas into reality.
          </p>

          {/* Search */}
          <div className="mt-9 w-full max-w-[560px] rounded-2xl border border-line bg-card p-2 shadow-[0_15px_60px_rgba(0,0,0,0.08)] dark:shadow-[0_15px_60px_rgba(0,0,0,0.25)]">
            <SearchBar />
          </div>

          {/* Popular searches */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs font-medium text-body">Popular:</span>
            {["UI Kits", "Next.js", "Icon Packs", "Templates"].map((item) => (
              <Link
                key={item}
                href={`/explore?search=${encodeURIComponent(item)}`}
                className="text-xs font-medium text-body underline decoration-line underline-offset-4 transition hover:text-primary"
              >
                {item}
              </Link>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              href="/explore"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Explore Marketplace
              <ArrowUpRight className="h-4 w-4" />
            </Link>

            <Link
              href="/become-a-seller"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-line bg-card px-6 text-sm font-semibold text-ink transition hover:border-primary/50"
            >
              Become a Seller
            </Link>
          </div>
        </MotionDiv>

        {/* Product gallery background */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[330px] overflow-hidden sm:h-[370px]">
          {/* Top fade: keeps the text readable */}
          <div className="absolute inset-0 z-10 bg-gradient-to-b from-shell via-shell/50 to-transparent" />

          {galleryItems.length > 0 ? (
            <div className="flex flex-col gap-3 opacity-75 transition-opacity duration-500 hover:opacity-95">
              {/* First gallery row */}
              <MotionDiv
                animate={{ x: ["0%", "-8%"] }}
                transition={{
                  duration: 35,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "linear",
                }}
                className="flex w-max gap-3"
              >
                {galleryItems.slice(0, mosaic.length * 2).map((p, index) => (
                  <Link
                    key={`top-${p.id}-${index}`}
                    href={`/products/${p.id}`}
                    className="group pointer-events-auto relative h-[180px] w-[240px] shrink-0 overflow-hidden rounded-xl border border-line bg-card sm:h-[205px] sm:w-[290px]"
                  >
                    {/* Above-the-fold hero image: preloaded (Next 16's `priority`) */}
                    <SafeImage
                      src={p.thumbnail}
                      alt={p.name}
                      fill
                      preload
                      sizes="(max-width: 640px) 240px, 290px"
                      className="object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                      fallback={
                        <div className="grid h-full w-full place-items-center bg-canvas text-4xl font-bold text-primary/50">
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                      }
                    />

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-12">
                      <p className="truncate text-sm font-semibold text-white">
                        {p.name}
                      </p>
                      <p className="mt-1 text-[10px] text-white/70">
                        {p.category} · {p.fileType?.toUpperCase() || "ZIP"}
                      </p>
                    </div>
                  </Link>
                ))}
              </MotionDiv>

              {/* Second gallery row */}
              <MotionDiv
                animate={{ x: ["-8%", "0%"] }}
                transition={{
                  duration: 40,
                  repeat: Infinity,
                  repeatType: "reverse",
                  ease: "linear",
                }}
                className="flex w-max gap-3"
              >
                {galleryItems
                  .slice(0, mosaic.length * 2)
                  .reverse()
                  .map((p, index) => (
                    <Link
                      key={`bottom-${p.id}-${index}`}
                      href={`/products/${p.id}`}
                      className="group pointer-events-auto relative h-[155px] w-[210px] shrink-0 overflow-hidden rounded-xl border border-line bg-card sm:h-[175px] sm:w-[260px]"
                    >
                      {/* Above-the-fold hero image: preloaded (Next 16's `priority`) */}
                      <SafeImage
                        src={p.thumbnail}
                        alt={p.name}
                        fill
                        preload
                        sizes="(max-width: 640px) 210px, 260px"
                        className="object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                        fallback={
                          <div className="grid h-full w-full place-items-center bg-canvas text-3xl font-bold text-primary/50">
                            {p.name.charAt(0).toUpperCase()}
                          </div>
                        }
                      />

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-10">
                        <p className="truncate text-xs font-semibold text-white">
                          {p.name}
                        </p>
                        <p className="mt-1 text-[10px] text-white/70">
                          {p.category}
                        </p>
                      </div>
                    </Link>
                  ))}
              </MotionDiv>
            </div>
          ) : (
            <div className="grid h-full grid-cols-4 gap-3 px-3 opacity-30">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-line bg-card"
                />
              ))}
            </div>
          )}
        </div>

        {/* Bottom gallery fade */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-shell to-transparent" />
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
                Describe your stack or goal to get tailored marketplace
                recommendations.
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
            <MotionArticle
              key={p.id}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.06 }}
              className="flex items-center gap-4 rounded-lg border border-line bg-card p-4"
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-md font-mono text-sm font-bold ${
                  i === 0
                    ? "bg-primary text-primary-foreground"
                    : "bg-mint text-primary"
                }`}
              >
                #{i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-base font-bold text-ink">
                  {p.name}
                </h3>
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
            </MotionArticle>
          ))}
        </div>
      </Section>

      {/* Featured Creators */}
      <Section
        title="The People Behind The Pixels"
        subtitle="Meet the independent creators shaping the future of digital design."
      >
        {data.creators.length > 0 && (
          <CreatorsCarousel creators={data.creators} />
        )}
      </Section>

      {/* Why Choose PixelMart */}
      <Section
        title="Why Choose PixelMart"
        subtitle="Built for reliable commercial licensing, instant file delivery, and fair creator payouts."
        tint
      >
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {whyChoose.map((item, i) => (
            <MotionDiv
              key={item.title}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.07 }}
            >
              <div className="h-full rounded-lg border border-line bg-card p-6">
                <span className="text-primary">
                  <FeatureIcon name={item.icon} />
                </span>
                <h3 className="mt-4 text-base font-bold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {item.text}
                </p>
              </div>
            </MotionDiv>
          ))}
        </div>
      </Section>

      {/* Verified Buyer Reviews */}
      <ReviewsCarousel reviews={data.reviews || []} />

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
            <MotionDiv
              key={s.step}
              {...sectionAnim}
              transition={{ ...sectionAnim.transition, delay: i * 0.07 }}
            >
              <div className="h-full rounded-lg border border-line bg-card p-6">
                <p className="font-mono text-sm font-bold text-primary">
                  {s.step}
                </p>
                <h3 className="mt-3 text-xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-body">
                  {s.text}
                </p>
              </div>
            </MotionDiv>
          ))}
        </div>
      </Section>

      {/* Become a Seller CTA */}
      <section className="bg-primary px-5 py-16 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <MotionDiv {...sectionAnim} className="max-w-2xl">
            <h2 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold text-primary-foreground">
              Publish Your Digital Products on PixelMart
            </h2>
            <p className="mt-4 text-base leading-relaxed text-aqua">
              Apply to become a verified creator, upload templates or code
              packages with private file storage, and keep 90% of every sale.
            </p>
          </MotionDiv>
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
            <h2 className="font-heading text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold text-ink">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-2 max-w-2xl text-sm text-body">{subtitle}</p>
            )}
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
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
  )
}
