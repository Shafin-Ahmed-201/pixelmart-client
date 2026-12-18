"use client";

// SearchBar — the hero search redirects to /explore?search=...
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar({ initial = "", autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    router.push(q ? `/explore?search=${encodeURIComponent(q)}` : "/explore");
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-xl gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus={autoFocus}
        placeholder="Search templates, icons, ebooks…"
        aria-label="Search products"
        className="h-12 w-full rounded-full border bg-background px-5 text-sm shadow-sm outline-none ring-primary/40 transition focus:ring-2"
      />
      <button
        type="submit"
        className="h-12 shrink-0 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
      >
        Search
      </button>
    </form>
  );
}
