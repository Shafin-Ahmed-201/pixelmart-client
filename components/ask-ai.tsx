"use client";

// AskAI — floating button (bottom-right) that opens a recommendation popup on any page.
// Calls POST /api/ai/recommend; the AI key stays on the Express server.
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import toast from "react-hot-toast";
import { Sparkles, X, Send, Loader2 } from "lucide-react";
import { apiPost, errorMessage } from "@/lib/api";
import type { Product } from "@/lib/types";

interface Recommendation extends Product {
  reason?: string;
}

export default function AskAI() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the input when the popup opens.
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim() || loading) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiPost<{ products: Recommendation[] }>("/api/ai/recommend", { query: query.trim() });
      setResults(res.products);
      if (res.products.length === 0) {
        toast("No matches found — try a different description.", { icon: "🤔" });
      }
    } catch (err) {
      setResults(null);
      setError(errorMessage(err));
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  function close() {
    setOpen(false);
    setResults(null);
    setError("");
  }

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label="Ask AI for product recommendations"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-lg transition hover:opacity-90"
      >
        {open ? <X className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
        {open ? "Close" : "Ask AI"}
      </button>

      {/* Popup */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-20 right-5 z-40 flex max-h-[75vh] w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border bg-background shadow-xl sm:w-[420px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b bg-gradient-to-r from-primary/15 to-background px-4 py-3">
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" /> Ask AI
              </span>
              <button onClick={close} aria-label="Close" className="rounded-full p-1 text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Query input */}
            <form onSubmit={ask} className="flex gap-2 border-b p-3">
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='e.g. "dark SaaS dashboard UI kit under $30"'
                aria-label="What are you looking for?"
                className="h-10 w-full rounded-full border bg-background px-4 text-sm outline-none ring-primary/40 focus:ring-2"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                aria-label="Send"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>

            {/* Results */}
            <div className="overflow-y-auto p-3">
              {loading && (
                <p className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" /> Asking the AI…
                </p>
              )}

              {!loading && error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              {!loading && !error && results && results.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No matching products found — try a different description.
                </p>
              )}

              {!loading && results && results.length > 0 && (
                <ul className="space-y-2">
                  {results.map((p) => (
                    <li key={p.id}>
                      <Link
                        href={`/products/${p.id}`}
                        onClick={close}
                        className="flex gap-3 rounded-xl border p-2.5 transition hover:border-primary/50 hover:bg-primary/5"
                      >
                        {p.thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element -- remote seller thumbnails are plain URLs
                          <img src={p.thumbnail} alt={p.name} className="h-14 w-14 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-muted text-lg">🛍️</div>
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{p.name}</p>
                          <p className="text-sm font-semibold text-primary">
                            ${(p.discountPercent > 0 ? p.price * (1 - p.discountPercent / 100) : p.price).toFixed(2)}
                            {p.discountPercent > 0 && (
                              <span className="ml-1.5 text-xs font-normal text-muted-foreground line-through">${p.price.toFixed(2)}</span>
                            )}
                          </p>
                          {p.reason && <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{p.reason}</p>}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              {!loading && !results && !error && (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  Describe what you need and the AI will pick products from our catalog.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
