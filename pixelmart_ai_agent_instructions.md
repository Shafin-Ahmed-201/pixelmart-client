# PixelMart – AI Agent Instructions (`AGENT.md`)

You are an AI coding assistant helping build **PixelMart**, a multi-vendor digital product marketplace.

## 1. Core Engineering Philosophy (STRICT)

Follow these rules in every single file you create or edit:

* **Do not over-engineer the application.**
* **Keep the implementation beginner-friendly.**
* **Prefer simple and readable code over advanced architecture.**
* **Do not introduce unnecessary libraries.**
* Use straightforward JavaScript (or minimal, clean TypeScript if configured—default to plain JavaScript/JSX for maximum simplicity unless the repo is already TypeScript).
* Write clear, concise comments explaining *why* non-obvious logic exists (especially for auth, Stripe verification, and MongoDB aggregations).
* Build in small, testable steps so the developer can make meaningful Git commits (minimum **20 client commits** and **12 server commits**).

## 2. Tech Stack & Constraints

* **Frontend:** Next.js (App Router), Tailwind CSS + **DaisyUI** (or Shadcn/Hero UI—pick one and stick to it; DaisyUI is simplest for beginners), Framer Motion (`framer-motion` / `motion`).
* **Backend:** Express.js (simple modular folder structure), MongoDB (official `mongodb` driver or Mongoose—keep schemas/queries simple).
* **Auth:** Better Auth with MongoDB Adapter (Email/Password + Google Social Login). **DO NOT** implement email verification or forgot password.
* **Payments:** **Stripe** ONLY (Checkout Sessions or Payment Intents initiated and verified on the Express backend).
* **AI Feature:** Simple Express backend endpoint calling an AI API (e.g., Gemini or OpenAI REST API via `fetch`) to recommend approved products based on a user's query.
* **Environment Variables:** Keep all secrets (MongoDB URI, Better Auth secret, Stripe secret key, AI API key) strictly in `.env`. Never hardcode keys.

## 3. Suggested Folder Structure (Simple & Modular)

### Client (`client/`)

```
src/
  app/
    page.jsx                  # Home page
    explore/page.jsx          # Explore Products (search, filter, sort, pagination)
    products/[id]/page.jsx    # Product Details + Reviews + Buy/Cart + Wishlist toggle
    become-a-seller/page.jsx  # Private: Buyer submits seller application
    checkout/page.jsx         # Private: Order summary + Coupon input + Stripe checkout
    payment/
      success/page.jsx
      failed/page.jsx
      cancelled/page.jsx
    login/page.jsx
    register/page.jsx
    about/page.jsx
    contact/page.jsx
    privacy/page.jsx
    terms/page.jsx
    unauthorized/page.jsx
    not-found.jsx
    dashboard/
      buyer/                  # Overview, purchases, wishlist, reviews, profile
      seller/                 # Overview, products/add, products, sales, earnings, reviews, profile
      admin/                  # Overview, users, sellers, products, orders, payments, coupons, reviews
  components/                 # Navbar, Footer, ProductCard, SearchBar, DashboardSidebar, AIRecommender
  lib/                        # api.js (simple fetch wrapper), auth-client.js
```

### Server (`server/`)

Use a simple **Models + Controllers + Routes** modular pattern. **Do NOT create a separate `services/` layer**—keep database queries directly inside the controllers so the code stays easy for beginners to follow.

```
src/
  config/
    db.js                     # MongoDB connection & indexes
    stripe.js                 # Stripe client setup
  middleware/
    auth.js                   # verifyToken, verifyAdmin, verifySeller, verifyBuyer
  models/                     # Mongoose schemas or MongoDB collection helpers (6 core collections)
    userModel.js              # Includes embedded wishlist[]
    productModel.js
    orderModel.js
    reviewModel.js
    sellerApplicationModel.js
    paymentModel.js
  controllers/                # Request/response logic & MongoDB queries
    productController.js
    orderController.js
    paymentController.js      # Stripe checkout creation, coupon validation & verification
    reviewController.js
    userController.js         # Profile & wishlist add/remove/list
    couponController.js       # Admin coupon management & checkout validation
    sellerApplicationController.js
    dashboardController.js    # MongoDB aggregation stats
    aiController.js           # AI product recommendations
  routes/                     # Express route definitions connected to controllers
    products.js
    orders.js
    payments.js
    reviews.js
    users.js
    coupons.js
    sellerApplications.js
    dashboard.js
    ai.js
  index.js                    # Express app setup, CORS, routes, error handler
```

## 4. Roles, Auth & Security Rules

* **Exactly 3 roles:** `buyer` (default on email & Google registration), `seller`, `admin`.
* **Registration fields:** Name, Email, Password (min 6 chars, at least 1 uppercase and 1 lowercase). The profile photo is added later from the Profile page (imgBB upload).
* **Server-side verification (`middleware/auth.js`):**
  * Extract and verify the Better Auth JWT/session token on every protected Express route.
  * Create reusable middleware: `verifyToken`, `verifyAdmin`, `verifySeller`, `verifyBuyer`.
  * **Never** trust client-sent `userId` or `role`. Always read them from the verified token/session.
  * Check **account status**: if a user is `blocked`, reject all protected actions.
  * Prevent users from changing their own `role` or `status` via profile updates or API manipulation.
  * Prevent deleting/demoting the only active Admin account.
* **Session persistence:** Reloading any private route must NOT redirect a logged-in user to `/login`.

## 5. Stripe Payment Integration (Backend-Verified)

1. **Create Checkout Session (`POST /api/payments/create-checkout-session`):**
   * Protected (`verifyToken`, `verifyBuyer`).
   * Read product IDs (and optional `couponCode`) from the request, look up real prices/discounts from MongoDB (**never** trust prices or discounts from the client).
   * If `couponCode` is provided, validate it on the backend (exists, active, not expired, usage limit not reached, not already used by this buyer).
   * Calculate `subtotal`, `discount` (product discount + valid coupon discount), and `finalAmount` on the server.
   * Save a pending order in MongoDB (`paymentStatus: "pending"`).
   * Create a Stripe Checkout Session using the `stripe` npm package and return `{ url, sessionId }`.

2. **Verify Payment (`POST /api/payments/verify-session` or Stripe Webhook):**
   * Retrieve the session from Stripe using `stripe.checkout.sessions.retrieve(sessionId)`.
   * Confirm `payment_status === "paid"`.
   * Update the order to `paid` and store `transactionId`, `paymentGateway: "stripe"`, and `validatedAt`.
   * If a coupon was used on the order, increment its `usedCount` and record the buyer's ID in its `usedBy` array.
   * Increment `totalSales` on each purchased product.
   * Calculate platform commission (**10%**) and seller net earnings (**90%**) per sold item.

3. **Admin Safety:** Admins must NOT be able to manually mark unverified orders as paid.

## 6. Database & Core Feature Checklist

### Database Optimization & Aggregation (Challenge 3)

* Use **MongoDB Indexes** on frequently queried fields:
  * Products: `status`, `category`, `price`, `totalSales`, `createdAt`, text index on `name`, `description`, `tags`.
  * Orders: `buyerId`, `status`, `createdAt`.
  * Reviews: `productId`, `buyerId`.
* Use **MongoDB Aggregation Pipelines** (`$match`, `$group`, `$sum`, `$avg`) for Buyer, Seller, and Admin dashboard stats and monthly charts. **Never** fetch all documents to compute stats on the client.
* **Dashboard charts** use `recharts` only (already installed — never add another charting library). Every chart is wrapped in `<ResponsiveContainer width="100%" height={280}>` inside the shared `components/chart-card.tsx` card:
  * Buyer: Monthly Spending (Area, paid orders) + Purchases by Category (Donut, via `$lookup` item → `product.category`).
  * Seller: Monthly Sales & Earnings (Bar, gross vs. net @ 90% from the seller's own `items.lineTotal`) + Product Status Breakdown (Donut: Approved / Pending / Rejected / Archived).
  * Admin: Monthly Sales & Revenue (Area + Line, dual axis, reusing `monthly`) + User Registrations (Bar) + Product Category Distribution (Donut).
  * Colors come from the `--chart-1…5` / `--primary` / `--line` CSS variables so light and dark mode both read cleanly, and each chart shows a **No data yet** empty state when the aggregation returns nothing.

### Search, Filter, Sort & Pagination (Challenges 1 & 2)

* `GET /api/products` must return **only `approved`** products for public requests.
* Combine via URL query params: `search`, `category`, `minPrice`, `maxPrice`, `rating`, `fileType`, `sort` (`price_asc`, `price_desc`, `newest`, `best_selling`), `page`, `limit`.
* Return `{ products, totalCount, currentPage, totalPages, pageSize }`.
* Reuse pagination on at least one other page (e.g., Admin Products, Orders, or Reviews).

### Key Functional Rules

* **Home Page:** Reusable Hero search bar (redirects to `/explore?search=...`), 6 Featured Products (`limit(6)`), Trending Products (by `totalSales`), Featured Creators, Why Choose PixelMart, at least 4 dynamic Customer Reviews, plus 2 extra sections (e.g., Recently Added, How It Works). Use smooth, subtle Framer Motion animations.
* **Product Details:** Public view; Buy Now / Add to Cart requires login (redirect guests to `/login`, then back to the product/checkout). Only verified buyers can submit **1 review per purchased product**, and they can edit/delete their own. Sellers cannot review their own products.
* **Become a Seller:** Logged-in Buyers submit store name, description, etc. Status: `pending` → `approved` (auto-updates role to `seller`) or `rejected`.
* **Seller Products:** New products start as `pending`. Digital files must be stored privately (save storage key/identifier in MongoDB). Sellers can view rejection reasons.
* **Admin Moderation:** Require a rejection reason when rejecting a product, and a moderation reason when removing a review.
* **AI Product Recommender:** Express endpoint takes user query, fetches a lightweight list of approved products from MongoDB, asks the AI API for relevant recommendations, and handles loading/error states gracefully.

## 7. Optional Features (Implemented)

To keep the required **6-collection design unchanged**, store Wishlist and Coupon data as embedded fields in existing documents.

### Optional 1: Wishlist

* Store `wishlist: []` (array of approved product ObjectIds/strings) directly on the **User** document.
* Buyers can add approved products to their wishlist, view saved products (`/dashboard/buyer/wishlist`), and remove them.
* **Prevent duplicates:** use MongoDB `$addToSet` when adding and `$pull` when removing.
* Show a simple heart/save button on `ProductCard` and `Product Details` (redirect guests to `/login`).

### Optional 3: Coupon & Discount System

* Store coupons as an embedded array/subdocument inside an existing appropriate document (e.g., platform settings or the product/order document as needed to keep the collection count at 6).
* Admin (`/dashboard/admin/coupons`) can create coupons with: `code` (uppercase, unique), `discountType` (`percentage` or `fixed`), `discountValue`, `expiresAt`, `usageLimit`, `usedCount` (default `0`), `usedBy` (array of buyer IDs), and `isActive`.
* On **Checkout**, provide a simple coupon input box with an "Apply" button that calls `POST /api/coupons/validate`.
* Always **re-validate** the coupon on the backend inside `POST /api/payments/create-checkout-session` to prevent invalid, expired, or repeated usage.

## 8. UI & Production Quality Standards

* Clean, modern, recruiter-friendly design with strong color contrast, uniform card heights/aspect ratios, consistent headings/buttons, and full responsiveness (mobile, tablet, desktop).
* Use the **X** logo (not the old Twitter bird) in the footer.
* Include proper **Loading** and **Error** states across pages, plus `not-found` and `unauthorized` pages.
* Verify production readiness: configure CORS properly for the deployed client URL, handle SPA/Next.js dynamic routes cleanly, and prevent 404/504/CORS errors.

## 9. How to Work With the User

* Before writing large features, briefly outline the simple plan and the exact files you will touch.
* Keep code explanations brief and beginner-friendly.
* After completing a logical chunk (e.g., Navbar, Auth setup, Stripe checkout route, Wishlist), remind the user of a good descriptive Git commit message.