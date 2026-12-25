"use client";

// "What Our Buyers Say" testimonial carousel on the home page — prev/next
// navigation with animated transitions. Receives its data from the Server
// Component that rendered the page.
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, BadgeCheck, Quote, Star, User } from "lucide-react";
import SafeImage from "@/components/safe-image";
import type { Review } from "@/lib/types";

export default function ReviewsCarousel({ reviews }: { reviews: Review[] }) {
  const [currentReview, setCurrentReview] = useState(0);
  const totalReviews = reviews.length;

  const nextReview = () => {
    setCurrentReview((prev) => (prev + 1) % totalReviews);
  };

  const prevReview = () => {
    setCurrentReview((prev) => (prev - 1 + totalReviews) % totalReviews);
  };

  const activeReview = reviews[currentReview];
  const upcomingReview = reviews[(currentReview + 1) % totalReviews];

  if (totalReviews === 0 || !activeReview) return null;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      {/* Section header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
        <div className="min-w-0">
          <h2 className="text-2xl tracking-tight sm:text-3xl md:text-4xl font-heading text-[clamp(1.75rem,3vw,2.25rem)] leading-tight font-bold text-ink">
            What Our Buyers Say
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
                  &ldquo;{activeReview.comment ||
                    "Great product, fast delivery!"}&rdquo;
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
                <SafeImage
                  src={activeReview.buyerImage}
                  alt={activeReview.buyerName || "Buyer"}
                  width={192}
                  height={256}
                  className="h-full w-full object-cover"
                  fallback={<User className="h-16 w-16 text-body" />}
                />
              </div>

              {/* Next buyer preview */}
              {totalReviews > 1 && upcomingReview && (
                <button
                  type="button"
                  onClick={nextReview}
                  aria-label="Show next buyer review"
                  className="flex h-24 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-canvas transition hover:border-primary sm:h-32 sm:w-28"
                >
                  <SafeImage
                    src={upcomingReview.buyerImage}
                    alt={upcomingReview.buyerName || "Next buyer"}
                    width={160}
                    height={192}
                    className="h-full w-full object-cover"
                    fallback={<User className="h-10 w-10 text-body" />}
                  />                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
