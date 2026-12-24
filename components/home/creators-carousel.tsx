"use client";

// Creator Spotlight carousel on the home page — cycles through the featured
// creators with animated transitions. Receives its data from the Server
// Component that rendered the page.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BadgeCheck, ChevronLeft, ChevronRight, ShoppingBag, Sparkles, Star, ArrowUpRight } from "lucide-react";
import SafeImage from "@/components/safe-image";
import type { Creator } from "@/lib/types";

export default function CreatorsCarousel({ creators }: { creators: Creator[] }) {
  const [activeCreator, setActiveCreator] = useState(0);

  const nextCreator = () => {
    setActiveCreator((prev) => (prev + 1) % creators.length);
  };

  const prevCreator = () => {
    setActiveCreator((prev) => (prev - 1 + creators.length) % creators.length);
  };

  const creator = creators[activeCreator];

  return (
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
                <SafeImage
                  src={creator.image}
                  alt={creator.name}
                  width={240}
                  height={240}
                  className="h-full w-full object-cover"
                  fallback={
                    <div className="grid h-full w-full place-items-center bg-primary/10 font-mono text-7xl font-bold text-primary">
                      {creator.name?.charAt(0).toUpperCase() || "S"}
                    </div>
                  }
                />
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
              {creators.map((c, i) => (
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
                {String(creators.length).padStart(2, "0")}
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
  );
}
