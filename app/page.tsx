"use client";

// Home page — hero search, featured/trending products, creators, why-choose,
// dynamic reviews + 2 extra sections (Recently Added, How It Works).
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, ShieldCheck, Zap, HeadphonesIcon, Rocket, Sparkles } from "lucide-react";
import SearchBar from "@/components/search-bar";
import ProductCard from "@/components/product-card";
import { Loading, ErrorBox } from "@/components/status";
import { apiGet } from "@/lib/api";
import type { HomeData } from "@/lib/types";

const whyChoose = [
  { icon: Zap, title: "Instant delivery", text: "Download your files the second payment is confirmed." },
  { icon: ShieldCheck, title: "Secure payments", text: "Every order is verified by Stripe on our backend." },
  { icon: HeadphonesIcon, title: "Real creators", text: "Buy directly from vetted sellers in the community." },
  { icon: Rocket, title: "AI matching", text: "Our recommender finds products that fit your query." },
];

const howItWorks = [
  { step: "1", title: "Discover", text: "Search or ask the AI recommender for exactly what you need." },
  { step: "2", title: "Purchase", text: "Pay securely with Stripe — coupons apply instantly." },
  { step: "3", title: "Download", text: "Your digital files unlock in your buyer dashboard." },
  { step: "4", title: "Create", text: "List your own products and earn 90% of every sale." },
];

export default function HomePage() {
  const [data, setData] = useState<HomeData | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  useEffect(() => {
    let alive = true;
    setError("");
    apiGet<HomeData>("/api/home")
      .then((d) => alive && setData(d))
      .catch((e) => alive && setError((e as Error).message));
    return () => {
      alive = false;
    };
  }, [reload]);

  if (error) return <div className="py-16"><ErrorBox message={error} onRetry={() => setReload((r) => r + 1)} /></div>;
  if (!data) return <Loading label="Loading PixelMart…" />;

  const sectionAnim = {
    initial: { opacity: 0, y: 16 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: { duration: 0.4 },
  };

  return (
    <div className="pb-16">
      {/* Hero — soft indigo radial glow + bold headline with one highlighted keyword */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EEF2FF]/70 dark:from-primary/25 via-background to-background px-4 py-24 text-center">
        {/* Radial glow blobs (pure CSS, no extra libraries) */}
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 -top-40 h-96 w-96 rounded-full bg-indigo-500/25 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl"
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="relative mx-auto max-w-3xl"
        >
          <span className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-card/80 px-3 py-1 text-xs font-medium text-primary shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5" /> AI-powered product discovery
          </span>
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Digital products from{" "}
            <span className="bg-gradient-to-r from-indigo-600 to-indigo-500 bg-clip-text text-transparent">
              independent creators
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Templates, icons, ebooks, presets and more — bought securely, delivered instantly.
          </p>
          <div className="mt-8 flex justify-center">
            <SearchBar />
          </div>
          {/* Colorful category pill previews */}
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {[
              { label: "templates", className: "bg-accent text-accent-foreground hover:bg-indigo-200" },
              { label: "icons", className: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
              { label: "ebooks", className: "bg-amber-50 text-amber-700 hover:bg-amber-100" },
              { label: "presets", className: "bg-rose-50 text-rose-700 hover:bg-rose-100" },
              { label: "fonts", className: "bg-sky-50 text-sky-700 hover:bg-sky-100" },
            ].map((c) => (
              <Link
                key={c.label}
                href={`/explore?search=${c.label}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${c.className}`}
              >
                {c.label}
              </Link>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Featured (6) */}
      <Section title="Featured Products" subtitle="Hand-picked by our team">
        <Grid>
          {data.featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </Grid>
      </Section>

      {/* Trending */}
      <Section title="Trending Now" subtitle="Best sellers this week" tint>
        <Grid>
          {data.trending.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </Grid>
      </Section>

      {/* Featured Creators */}
      <Section title="Featured Creators" subtitle="Sellers you should follow">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.creators.map((c, i) => (
            <motion.div key={c.sellerId} {...sectionAnim} transition={{ ...sectionAnim.transition, delay: i * 0.06 }}>
              <div className="h-full rounded-2xl border border-border bg-card p-5 text-center transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10">
                <div className="mx-auto grid h-14 w-14 place-items-center overflow-hidden rounded-full bg-accent text-lg font-bold text-primary">
                  {c.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.image} alt={c.name} className="h-full w-full object-cover" />
                  ) : (
                    c.name?.charAt(0).toUpperCase() || "S"
                  )}
                </div>
                <h3 className="mt-3 font-semibold">{c.name}</h3>
                <p className="text-sm text-muted-foreground">
                  {c.productCount} products · {c.totalSales} sales
                </p>
                <p className="mt-1 flex items-center justify-center gap-1 text-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" /> {c.avgRating?.toFixed(1) || "—"}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      {/* Why Choose PixelMart — tinted band */}
      <section className="bg-[#EEF2FF]/50 dark:bg-secondary/60 px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <motion.h2 {...sectionAnim} className="text-center text-3xl font-bold">
            Why choose PixelMart?
          </motion.h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {whyChoose.map((item, i) => (
              <motion.div key={item.title} {...sectionAnim} transition={{ ...sectionAnim.transition, delay: i * 0.07 }}>
                <div className="h-full rounded-2xl border border-border bg-card p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-indigo-500/10">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent">
                    <item.icon className="h-5 w-5 text-primary" />
                  </span>
                  <h3 className="mt-3 font-semibold">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic customer reviews (at least 4) */}
      <Section title="What customers say" subtitle="Real reviews from real buyers">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.reviews.map((r, i) => (
            <motion.figure key={r.id} {...sectionAnim} transition={{ ...sectionAnim.transition, delay: i * 0.06 }}>
              <blockquote className="h-full rounded-2xl border border-border bg-card p-5 text-sm">
                <div className="mb-2 flex gap-0.5">
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star
                      key={s}
                      className={`h-4 w-4 ${s < r.rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"}`}
                    />
                  ))}
                </div>
                <p className="text-muted-foreground">“{r.comment || "Great product, fast delivery!"}”</p>
                <figcaption className="mt-3 flex items-center gap-2 font-medium">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-accent text-xs text-primary">
                    {r.buyerName?.charAt(0).toUpperCase() || "B"}
                  </span>
                  {r.buyerName}
                </figcaption>
              </blockquote>
            </motion.figure>
          ))}
        </div>
      </Section>

      {/* Extra section 1: Recently Added */}
      <Section title="Recently Added" subtitle="Fresh uploads from sellers" tint>
        <Grid>
          {data.recent.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </Grid>
      </Section>

      {/* Extra section 2: How It Works */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-6xl">
          <motion.h2 {...sectionAnim} className="text-center text-3xl font-bold">
            How it works
          </motion.h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorks.map((s, i) => (
              <motion.div key={s.step} {...sectionAnim} transition={{ ...sectionAnim.transition, delay: i * 0.07 }}>
                <div className="h-full rounded-2xl border border-border bg-card p-5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-indigo-600 to-indigo-500 font-bold text-white shadow-sm shadow-indigo-500/30">
                    {s.step}
                  </span>
                  <h3 className="mt-3 font-semibold">{s.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/explore"
              className="inline-block rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500 px-7 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-500/30 transition hover:from-indigo-700 hover:to-indigo-600"
            >
              Browse all products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// Section header — `tint` alternates the band background between #FFFFFF and a soft indigo tint.
function Section({
  title,
  subtitle,
  tint = false,
  children,
}: {
  title: string;
  subtitle?: string;
  tint?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={tint ? "bg-[#EEF2FF]/40 dark:bg-secondary/60 px-4 py-16" : "bg-card px-4 py-16"}>
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">{title}</h2>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
          </div>
          <Link href="/explore" className="shrink-0 text-sm font-medium text-primary hover:underline">
            View all →
          </Link>
        </div>
        {children}
      </div>
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
