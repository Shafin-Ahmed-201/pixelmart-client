import type { NextConfig } from "next"

// Absolute URL of the Express backend, e.g. http://localhost:5000 or
// https://your-api.vercel.app (no trailing slash). Read server-side only, so it
// does NOT need a NEXT_PUBLIC_ prefix. Set it in the Vercel web project; leave
// it unset in local development (there the app calls the API directly).
const backendUrl = process.env.API_PROXY_URL?.replace(/\/+$/, "")

const nextConfig: NextConfig = {
  // Which remote hosts <Image> is allowed to optimize images from.
  // The named hosts are the ones the app itself produces (ImgBB profile
  // photos, Google login avatars, seeded thumbnails). Product thumbnails,
  // however, are plain URLs typed in by sellers, so the final wildcard
  // keeps any other host working — without it an unknown host would make
  // <Image> throw at render time.
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "i.ibb.co" }, // ImgBB profile photos
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // Google login avatars
      { protocol: "https", hostname: "images.unsplash.com" }, // seeded product thumbnails
      { protocol: "https", hostname: "imgs.search.brave.com" }, // seeded review photos
      { hostname: "**" }, // any other host (seller-entered thumbnails)
    ],
  },
  // In production the browser only talks to our own origin: fetch("/api/...")
  // is proxied here to the Express backend. Because the request stays
  // same-origin, the Better Auth session cookie is always sent — protected
  // routes authenticate even though web and api are separate Vercel projects.
  //
  // `fallback` runs AFTER dynamic routes, so /api/auth/* is still served by
  // app/api/auth/[...all]/route.ts (Better Auth) and never reaches Express.
  async rewrites() {
    if (!backendUrl) return []
    return {
      fallback: [{ source: "/api/:path*", destination: `${backendUrl}/api/:path*` }],
    }
  },
}

export default nextConfig
