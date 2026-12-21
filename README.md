# PixelMart

A multi-vendor digital product marketplace. Buyers browse and purchase digital goods, sellers manage their own catalog and earnings, and admins moderate the whole platform.

Monorepo with two independent apps (each with its own Git history):

| Folder | App | Stack |
| --- | --- | --- |
| `web/` | Client | Next.js 16 (App Router), React 19, Tailwind CSS 4, shadcn/ui, Recharts |
| `api/` | Server | Express 5, MongoDB (native driver), Better Auth, Stripe, Gemini |

## Features

**Storefront**
- Home page with featured / trending / recent products, top creators and category rails
- Product catalog with search, filters, sorting and pagination
- Product detail page with reviews, seller info and related items
- Shopping cart, coupon codes and Stripe checkout
- Wishlist, "Ask AI" recommendation popup (Gemini) with per-product reasons
- Dark mode, toast notifications and a fully responsive layout

**Roles** — `buyer`, `seller`, `admin`, enforced on the API (never trusted from the client)
- **Buyer** — orders, reviews, wishlist, profile, monthly spend charts
- **Seller** — product CRUD with moderation status, sales/earnings charts (gross vs. net after the 10% platform fee), reviews on own products, payout summary
- **Admin** — user management (block/unblock), product moderation, orders, payments audit, coupons, seller applications, reviews, dashboard with revenue / signups / category distribution charts

**Auth & security**
- Better Auth (email/password + optional Google sign-in) shared between Next.js and Express — same secret, same MongoDB, session cookie verified on every protected API route
- Role and status are server-side only (`role` is not client-writable on signup)
- Blocked accounts are rejected by middleware
- Central JSON error handler and 404 for unknown API routes

**Payments**
- Stripe Checkout session creation + backend verification (the server, not the client, confirms the payment)
- Commission split recorded per payment: platform fee vs. seller earnings

## Project structure

```
PixelMart/
├── web/                      # Next.js client
│   ├── app/                  # routes (App Router)
│   │   ├── (auth)/           # shadcn sign-in / sign-up
│   │   ├── api/auth/[...all] # Better Auth route handler
│   │   ├── dashboard/
│   │   │   ├── buyer/        # orders, reviews, wishlist, profile
│   │   │   ├── seller/       # products, sales, earnings, reviews, profile
│   │   │   └── admin/        # users, products, orders, payments, coupons,
│   │   │                     # sellers, reviews, profile
│   │   ├── products/         # catalog + detail
│   │   ├── cart/  checkout/  payment/
│   │   └── explore/  about/  contact/  become-a-seller/ ...
│   ├── components/           # UI, charts, ConfirmModal, profile-page, navbar
│   ├── lib/                  # api.ts fetch wrapper, auth.ts, auth-client.ts
│   └── hooks/
└── api/                      # Express server
    └── src/
        ├── index.js          # app bootstrap, CORS, routes, error handler
        ├── config/           # db, stripe, better-auth instance
        ├── routes/           # products, orders, payments, reviews, users,
        │                     # coupons, seller-applications, dashboard, ai, home
        ├── controllers/      # request handlers + MongoDB aggregations
        ├── models/           # data access + DTO mapping
        └── middleware/       # verifyToken / verifyAdmin / verifySeller / verifyBuyer
```

## Getting started

### Prerequisites
- Node.js 20+
- A MongoDB database (local or Atlas)
- Stripe account (test keys are fine)
- Gemini API key (only needed for AI recommendations)
- Optional: Google OAuth credentials for Google sign-in, imgBB key for image uploads

### 1. API

```bash
cd api
npm install
```

Create `api/.env`:

```env
PORT=5000
CLIENT_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://...
BETTER_AUTH_SECRET=your-shared-secret
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
GEMINI_API_KEY=...
GEMINI_AI_MODEL=gemma-4-26b-a4b-it
```

```bash
npm run dev     # http://localhost:5000 (node --watch)
```

### 2. Web

```bash
cd web
npm install
```

Create `web/.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
BETTER_AUTH_SECRET=your-shared-secret     # must match api/.env
BETTER_AUTH_URL=http://localhost:3000
MONGODB_URI=mongodb+srv://...             # same database as the API
NEXT_PUBLIC_APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXT_PUBLIC_GOOGLE_ENABLED=true
NEXT_PUBLIC_IMGBB_API_KEY=...
```

```bash
npm run dev       # http://localhost:3000
npm run build     # production build
npm run start     # serve production build
npm run lint      # eslint
npm run typecheck # tsc --noEmit
npm run format    # prettier
```

> Run both apps together: the API on `:5000`, the web app on `:3000`. CORS on the API allows `CLIENT_URL`, and every client fetch carries `credentials: "include"` so the session cookie flows through.

## API overview

Base URL: `http://localhost:5000` — health check at `GET /api/health`.

| Group | Endpoints | Access |
| --- | --- | --- |
| `/api/home` | `GET /` | public |
| `/api/products` | `GET /`, `/featured`, `/trending`, `/recent`, `/creators`, `GET /:id` | public (optional session) |
| | `GET /admin`, `GET /mine`, `POST /`, `PATCH /:id`, `DELETE /:id` | admin / seller |
| `/api/orders` | `GET /me`, `GET /seller`, `GET /`, `GET /:id`, `PATCH /:id` | buyer / seller / admin |
| `/api/payments` | `POST /create-checkout-session`, `POST /verify-session` | buyer |
| | `GET /` | admin |
| `/api/reviews` | `GET /product/:productId` | public |
| | `GET /mine`, `GET /seller`, `GET /`, `POST /`, `PATCH /:id`, `DELETE /:id` | buyer / seller / admin |
| `/api/users` | `GET /me`, `PATCH /me`, wishlist `GET/POST/DELETE` | authenticated |
| | `GET /`, `PATCH /:id`, `DELETE /:id` | admin |
| `/api/coupons` | `POST /validate` | authenticated |
| | `GET /`, `POST /`, `PATCH /:code`, `DELETE /:code` | admin |
| `/api/seller-applications` | `POST /`, `GET /me` | authenticated |
| | `GET /`, `PATCH /:id` | admin |
| `/api/dashboard` | `GET /buyer` | authenticated |
| | `GET /seller` | seller or admin |
| | `GET /admin` | admin |
| `/api/ai` | `POST /recommend` `{ query }` → `{ productIds, products, reasons }` | public |

Responses use `{ message }` for errors; auth uses the Better Auth session cookie.

## Deployment

Both apps ship as **separate Vercel projects**. In production the browser only ever calls the **web** origin: `next.config.ts` proxies `/api/*` to the Express backend (`API_PROXY_URL`), so the Better Auth session cookie stays same-origin and protected routes authenticate.

- **Web** — standard Next.js build (`npm run build`). Env:
  - `API_PROXY_URL=https://your-api.vercel.app` — where `/api/*` is proxied to
  - `BETTER_AUTH_URL=https://your-web.vercel.app` — must match the URL users visit
  - `CLIENT_URL=https://your-web.vercel.app` (trusted origin) and `BETTER_AUTH_SECRET` — same value as the API project
  - leave `NEXT_PUBLIC_API_URL` **unset** (it is only for local dev pointing at `http://localhost:5000`)
  - plus `MONGODB_URI` and the Google/ImgBB keys from `.env`
- **API** — deploy the `api/` folder as its own Vercel project (Node runtime, `src/index.js`). Env:
  - `CLIENT_URL=https://your-web.vercel.app` — CORS allowlist + Better Auth trusted origin (comma-separate several origins)
  - `BETTER_AUTH_URL=https://your-web.vercel.app` and `BETTER_AUTH_SECRET` — **identical to the web project**, so the session cookie name (`__Secure-better-auth.session_token` on HTTPS) and signature match
  - `MONGODB_URI` (same database), `STRIPE_*`, `GEMINI_*`

## Notes

- Money values are stored as numbers and rounded to 2 decimals at the aggregation edge.
- Dashboard stats are computed with MongoDB aggregations on the server — raw documents never leave the API.
- Seller monthly sales count only that seller's own line items (`items.sellerId`), never the whole order total.
- `web/pixelmart_ai_agent_instructions.md` holds the coding conventions used across this project.
