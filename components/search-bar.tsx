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
    <form onSubmit={submit} className="flex w-full max-w-xl gap-2 rounded-2xl border border-border bg-card p-2 shadow-lg shadow-indigo-500/10">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        autoFocus={autoFocus}
        placeholder="Search templates, icons, ebooks…"
        aria-label="Search products"
        className="h-11 w-full rounded-xl bg-transparent px-4 text-sm outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        className="h-11 shrink-0 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 px-6 text-sm font-semibold text-white transition hover:from-indigo-700 hover:to-indigo-600"
      >
        Search
      </button>
    </form>
  );
}
