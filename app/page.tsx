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
    <div className="space-y-16 pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-primary/10 to-background px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-3xl"
        >
          <span className="inline-flex items-center gap-1 rounded-full border bg-background px-3 py-1 text-xs font-medium text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> AI-powered product discovery
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Digital products from <span className="text-primary">independent creators</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
            Templates, icons, ebooks, presets and more — bought securely, delivered instantly.
          </p>
          <div className="mt-8 flex justify-center">
            <SearchBar />
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
            <span>Popular:</span>
            {["templates", "icons", "ebooks", "presets"].map((t) => (
              <Link key={t} href={`/explore?search=${t}`} className="underline-offset-2 hover:text-primary hover:underline">
                {t}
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
      <Section title="Trending Now" subtitle="Best sellers this week">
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
              <div className="rounded-xl border bg-card p-5 text-center">
                <div className="mx-auto grid h-14 w-14 place-items-center overflow-hidden rounded-full bg-primary/10 text-lg font-bold text-primary">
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

      {/* Why Choose PixelMart */}
      <section className="rounded-2xl bg-muted/50 px-4 py-14">
        <div className="mx-auto max-w-6xl">
          <motion.h2 {...sectionAnim} className="text-center text-3xl font-bold">
            Why choose PixelMart?
          </motion.h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {whyChoose.map((item, i) => (
              <motion.div key={item.title} {...sectionAnim} transition={{ ...sectionAnim.transition, delay: i * 0.07 }}>
                <div className="h-full rounded-xl border bg-background p-5">
                  <item.icon className="h-6 w-6 text-primary" />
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
              <blockquote className="h-full rounded-xl border bg-card p-5 text-sm">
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
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-xs text-primary">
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
      <Section title="Recently Added" subtitle="Fresh uploads from sellers">
        <Grid>
          {data.recent.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </Grid>
      </Section>

      {/* Extra section 2: How It Works */}
      <section className="px-4">
        <div className="mx-auto max-w-6xl">
          <motion.h2 {...sectionAnim} className="text-center text-3xl font-bold">
            How it works
          </motion.h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorks.map((s, i) => (
              <motion.div key={s.step} {...sectionAnim} transition={{ ...sectionAnim.transition, delay: i * 0.07 }}>
                <div className="h-full rounded-xl border bg-card p-5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-primary font-bold text-primary-foreground">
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
              className="inline-block rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Browse all products
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section className="mx-auto max-w-7xl px-4">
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
    </section>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}
