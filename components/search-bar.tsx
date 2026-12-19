"use client";

// SearchBar — the hero search redirects to /explore?search=...
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";

export default function SearchBar({ initial = "", autoFocus = false }: { initial?: string; autoFocus?: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    router.push(q ? `/explore?search=${encodeURIComponent(q)}` : "/explore");
  }

  return (
    <form
      onSubmit={submit}
      className="flex w-full max-w-xl items-center gap-2 rounded-lg border border-line bg-card p-2"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 pl-2">
        <Search className="h-5 w-5 shrink-0 text-body" aria-hidden="true" />
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoFocus={autoFocus}
          placeholder="Search UI kits, Next.js, Maya Lin, or .fig..."
          aria-label="Search products"
          className="h-9 w-full min-w-0 bg-transparent text-sm text-ink outline-none placeholder:text-placeholder"
        />
      </div>
      <button
        type="submit"
        className="h-9 shrink-0 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary-dark"
      >
        Search
      </button>
    </form>
  );
}
