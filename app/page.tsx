"use client"

// Home page — hero search, AI finder strip, featured/trending products,
// creators, why-choose, verified reviews, how-it-works and the seller CTA.
import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowRight, ArrowUpRight, BadgeCheck, Sparkles, Star,ArrowLeft, Quote,User,ChevronLeft,ChevronRight,ShoppingBag} from "lucide-react"
import SearchBar from "@/components/search-bar"
import ProductCard from "@/components/product-card"
import { ErrorBox } from "@/components/status"
import { HomeSkeleton } from "@/components/skeletons"
import { apiGet } from "@/lib/api"
import type { HomeData } from "@/lib/types"
import { motion, AnimatePresence } from "framer-motion";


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
  const [currentReview, setCurrentReview] = useState(0);
  const [activeCreator, setActiveCreator] = useState(0);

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
  if (!data) return <HomeSkeleton />

  const sectionAnim = {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.4 },
  }

  // Four asset-type tiles for the hero mosaic, driven by real products.
  const mosaic = data.featured.slice(0, 4);

  const galleryItems = mosaic.length
    ? [...mosaic, ...mosaic, ...mosaic]
    : [];
//Verified user revier motion section
const reviews = data.reviews || [];
const totalReviews = reviews.length;

const nextReview = () => {
  setCurrentReview((prev) => (prev + 1) % totalReviews);
};

const prevReview = () => {
  setCurrentReview(
    (prev) => (prev - 1 + totalReviews) % totalReviews
  );
};

const activeReview = reviews[currentReview];

const upcomingReview =
  reviews[(currentReview + 1) % totalReviews];

//Top Creators section
const nextCreator = () => {
  setActiveCreator((prev) => (prev + 1) % data.creators.length);
};

const prevCreator = () => {
  setActiveCreator(
    (prev) => (prev - 1 + data.creators.length) % data.creators.length
  );
};

const creator = data.creators[activeCreator];

  return (
    <div>
      {/* Hero — asymmetric showcase: copy + search on the left, 2x2 asset mosaic on the right */}

{/* PixelMart Hero */}
<section className="relative isolate min-h-[720px] overflow-hidden bg-shell px-5 pb-0 pt-16 text-ink transition-colors sm:px-8 sm:pt-20 lg:min-h-[780px]">

  {/* Background glow */}
  <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
    <div className="absolute left-1/2 top-[-250px] h-[550px] w-[800px] -translate-x-1/2 rounded-full bg-primary/10 blur-[130px]" />
    <div className="absolute bottom-0 left-1/4 h-80 w-80 rounded-full bg-primary/5 blur-[100px]" />
  </div>

  {/* Main content */}
  <motion.div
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
    <h1 className="max-w-4xl text-[clamp(2.8rem,7vw,5.5rem)] font-black leading-[0.98] tracking-[-0.055em] text-ink">
      Everything you need
      <span className="block">
        to create{" "}
        <span className="font-serif font-medium italic text-primary">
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
  </motion.div>

  {/* Product gallery background */}
  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[330px] overflow-hidden sm:h-[370px]">

    {/* Top fade: keeps the text readable */}
    <div className="absolute inset-0 z-10 bg-gradient-to-b from-shell via-shell/50 to-transparent" />

    {galleryItems.length > 0 ? (
      <div className="flex flex-col gap-3 opacity-75 transition-opacity duration-500 hover:opacity-95">

        {/* First gallery row */}
        <motion.div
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
              className="pointer-events-auto group relative h-[180px] w-[240px] shrink-0 overflow-hidden rounded-xl border border-line bg-card sm:h-[205px] sm:w-[290px]"
            >
              {p.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.thumbnail}
                  alt={p.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
              ) : (
                <div className="grid h-full place-items-center bg-canvas text-4xl font-bold text-primary/50">
                  {p.name.charAt(0).toUpperCase()}
                </div>
              )}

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
        </motion.div>

        {/* Second gallery row */}
        <motion.div
          animate={{ x: ["-8%", "0%"] }}
          transition={{
            duration: 40,
            repeat: Infinity,
            repeatType: "reverse",
            ease: "linear",
          }}
          className="flex w-max gap-3"
        >
          {galleryItems.slice(0, mosaic.length * 2).reverse().map((p, index) => (
            <Link
              key={`bottom-${p.id}-${index}`}
              href={`/products/${p.id}`}
              className="pointer-events-auto group relative h-[155px] w-[210px] shrink-0 overflow-hidden rounded-xl border border-line bg-card sm:h-[175px] sm:w-[260px]"
            >
              {p.thumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.thumbnail}
                  alt={p.name}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover opacity-70 transition duration-700 group-hover:scale-105 group-hover:opacity-100"
                />
              ) : (
                <div className="grid h-full place-items-center bg-canvas text-3xl font-bold text-primary/50">
                  {p.name.charAt(0).toUpperCase()}
                </div>
              )}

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
        </motion.div>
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
  title="The People Behind The Pixels"
  subtitle="Meet the independent creators shaping the future of digital design."
>
  {data.creators.length > 0 && (
    <div className="relative overflow-hidden rounded-3xl border border-line bg-card">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-primary/5 blur-3xl"
        />
        <div className="absolute bottom-0 left-0 h-64 w-64 rounded-full bg-primary/5 blur-3xl" />
      </div>

      <div className="relative grid min-h-[380px] md:grid-cols-[1fr_1.1fr]">
        {/* Left: Creator visual */}
        <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden border-b border-line bg-canvas/50 p-8 md:border-b-0 md:border-r">
          <motion.div
            key={`circle-${activeCreator}`}
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute h-64 w-64 rounded-full border border-primary/20 md:h-80 md:w-80"
          />

          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 35, repeat: Infinity, ease: "linear" }}
            className="absolute h-72 w-72 rounded-full border border-dashed border-primary/20 md:h-[370px] md:w-[370px]"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={creator.sellerId}
              initial={{ opacity: 0, scale: 0.85, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              transition={{ duration: 0.45 }}
              className="relative z-10"
            >
              <div className="h-48 w-48 overflow-hidden rounded-full border-[6px] border-card bg-card shadow-2xl md:h-60 md:w-60">
                {creator.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={creator.image}
                    alt={creator.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center bg-primary/10 font-mono text-7xl font-bold text-primary">
                    {creator.name?.charAt(0).toUpperCase() || "S"}
                  </div>
                )}
              </div>

              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="absolute -right-8 top-5 rounded-2xl border border-line bg-card p-3 shadow-lg"
              >
                <BadgeCheck className="h-6 w-6 text-primary" />
              </motion.div>

              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute -bottom-3 -left-8 flex items-center gap-2 rounded-xl border border-line bg-card px-4 py-3 shadow-lg"
              >
                <Star className="h-4 w-4 fill-orange text-orange" />
                <span className="font-mono text-sm font-bold text-ink">
                  {creator.avgRating?.toFixed(1) || "—"} Rating
                </span>
              </motion.div>
            </motion.div>
          </AnimatePresence>

          <span className="absolute bottom-5 left-6 font-mono text-[10px] uppercase tracking-[0.25em] text-body">
            Independent talent / 001
          </span>
        </div>

        {/* Right: Creator information */}
        <div className="flex flex-col justify-center p-7 sm:p-10 md:p-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={creator.sellerId}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="flex flex-1 flex-col"
            >
              <div className="mb-6 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-primary">
                  Creator Spotlight
                </span>
              </div>

              <h3 className="text-3xl font-black tracking-tight text-ink sm:text-4xl lg:text-5xl">
                {creator.name}
                <span className="text-primary">.</span>
              </h3>

              <div className="mt-3 flex items-center gap-2">
                <BadgeCheck className="h-4 w-4 text-primary" />
                <span className="text-sm text-body">
                  Verified Marketplace Creator
                </span>
              </div>

              <p className="mt-5 max-w-sm text-sm leading-7 text-body">
                Creating and sharing quality digital products with the
                creative community.
              </p>

              {/* Statistics */}
              <div className="mt-9 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-line bg-canvas/60 p-4">
                  <ShoppingBag className="mb-3 h-5 w-5 text-primary" />
                  <p className="font-mono text-3xl font-bold text-ink">
                    {creator.productCount}
                  </p>
                  <p className="mt-1 text-xs text-body">Published Products</p>
                </div>

                <div className="rounded-2xl border border-line bg-canvas/60 p-4">
                  <ArrowUpRight className="mb-3 h-5 w-5 text-primary" />
                  <p className="font-mono text-3xl font-bold text-ink">
                    {creator.totalSales}
                  </p>
                  <p className="mt-1 text-xs text-body">Total Sales</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
            <div className="flex items-center gap-2">
              {data.creators.map((c, i) => (
                <button
                  key={c.sellerId}
                  type="button"
                  onClick={() => setActiveCreator(i)}
                  aria-label={`Show creator ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    activeCreator === i
                      ? "w-9 bg-primary"
                      : "w-3 bg-line hover:bg-primary/50"
                  }`}
                />
              ))}
              <span className="ml-2 font-mono text-xs text-body">
                {String(activeCreator + 1).padStart(2, "0")} /{" "}
                {String(data.creators.length).padStart(2, "0")}
              </span>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={prevCreator}
                aria-label="Previous creator"
                className="grid h-10 w-10 place-items-center rounded-full border border-line transition hover:border-primary hover:bg-primary hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={nextCreator}
                aria-label="Next creator"
                className="grid h-10 w-10 place-items-center rounded-full border border-line transition hover:border-primary hover:bg-primary hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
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

{totalReviews > 0 && activeReview && (
  <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
    {/* Section header */}
    <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl md:text-4xl">
          What Our{" "}
          <span className="text-primary">Buyers Say</span>
        </h2>

        <p className="mt-2 text-sm text-body">
          Real feedback from our verified buyers.
        </p>
      </div>

      {/* Navigation */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <button
          type="button"
          onClick={prevReview}
          disabled={totalReviews <= 1}
          aria-label="Previous review"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-primary text-primary transition hover:bg-primary hover:text-primary-foreground disabled:opacity-40 sm:h-11 sm:w-11"
        >
          <ArrowLeft size={19} />
        </button>

        <span className="whitespace-nowrap font-mono text-xs text-body sm:text-sm">
          <span className="font-semibold text-primary">
            {String(currentReview + 1).padStart(2, "0")}
          </span>
          {" / "}
          {String(totalReviews).padStart(2, "0")}
        </span>

        <button
          type="button"
          onClick={nextReview}
          disabled={totalReviews <= 1}
          aria-label="Next review"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-80 disabled:opacity-40 sm:h-11 sm:w-11"
        >
          <ArrowRight size={19} />
        </button>
      </div>
    </div>

    {/* Testimonial card */}
    <div className="w-full overflow-hidden rounded-2xl border border-line bg-card">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeReview.id}
          initial={{ opacity: 0, x: 35 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -35 }}
          transition={{ duration: 0.3 }}
          className="grid min-w-0 items-center gap-8 p-5 sm:p-6 md:p-8 lg:grid-cols-[1.2fr_1fr]"
        >
          {/* Left: Review content */}
          <div className="flex min-w-0 flex-col justify-between">
            <div className="min-w-0">
              <Quote
                size={42}
                className="mb-4 fill-primary text-primary"
              />

              <p className="break-words text-base italic leading-relaxed text-ink md:text-lg">
                “{activeReview.comment ||
                  "Great product, fast delivery!"}”
              </p>
            </div>

            {/* Buyer information and rating */}
            <div className="mt-22 flex flex-wrap items-end justify-between gap-4">
              <div className="min-w-0">
                <h3 className="break-words font-semibold text-ink">
                  {activeReview.buyerName || "Buyer"}
                </h3>

                <div className="mt-1 flex items-center gap-1.5 text-xs text-body">
                  <BadgeCheck size={15} className="shrink-0 text-primary" />
                  Verified Buyer
                </div>
              </div>

              <div className="shrink-0">
                <div className="flex gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      size={18}
                      className={
                        i < activeReview.rating
                          ? "fill-orange text-orange"
                          : "text-line"
                      }
                    />
                  ))}
                </div>

                <p className="mt-1 text-right text-xs text-body">
                  {activeReview.rating.toFixed(1)} · Star Rating
                </p>
              </div>
            </div>
          </div>

          {/* Right: Buyer images */}
          <div className="flex min-w-0 items-end justify-center gap-3 sm:gap-4">
            {/* Active buyer */}
            <div className="flex h-48 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-canvas sm:h-60 sm:w-44 lg:h-64 lg:w-48">
              {activeReview.buyerImage ? (
                <img
                  src={activeReview.buyerImage}
                  alt={activeReview.buyerName || "Buyer"}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              ) : (
                <User className="h-16 w-16 text-body" />
              )}
            </div>

            {/* Next buyer preview */}
            {totalReviews > 1 && upcomingReview && (
              <button
                type="button"
                onClick={nextReview}
                aria-label="Show next buyer review"
                className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-canvas transition hover:border-primary sm:h-32 sm:w-28"
              >
                {upcomingReview.buyerImage ? (
                  <img
                    src={upcomingReview.buyerImage}
                    alt={upcomingReview.buyerName || "Next buyer"}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User className="h-10 w-10 text-body" />
                )}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  </section>
)}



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
