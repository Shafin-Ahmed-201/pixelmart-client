// lib/server-api.ts — tiny fetch helper for Server Components.
//
// Server Components run on the server, so two things differ from lib/api.ts:
//   • The URL must be absolute. NEXT_PUBLIC_API_URL is the local-dev backend
//     (http://localhost:5000) and API_PROXY_URL is the production backend that
//     next.config.ts proxies /api/* to. With neither set we call our own
//     origin and let that rewrite pass the request on to Express.
//   • Browser cookies are NOT attached automatically. These helpers are for
//     PUBLIC endpoints only — anything session-specific still loads in a
//     Client Component (where lib/api.ts sends the Better Auth cookie).
//
// Every error surfaces as an Error with the server's { message }, exactly the
// way lib/api.ts reports errors on the client, so pages can show the same
// error UI they always did.
const API_ORIGIN = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.API_PROXY_URL ||
  `http://localhost:${process.env.PORT || 3000}`
).replace(/\/+$/, "");

export interface ServerGetOptions {
  /** Seconds to cache the response (e.g. 60). Omit — or pass 0 — for always-fresh data. */
  revalidate?: number;
}

export async function serverGet<T>(path: string, options: ServerGetOptions = {}): Promise<T> {
  const { revalidate } = options;
  const res = await fetch(`${API_ORIGIN}${path}`, {
    // Default is `no-store` — fresh on every render — which is what dynamic
    // data (search, filters, reviews) wants. `revalidate` opts into ISR.
    ...(revalidate && revalidate > 0 ? { next: { revalidate } } : { cache: "no-store" }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || "Something went wrong");
  }
  return data as T;
}
