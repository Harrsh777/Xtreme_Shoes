# Xtreme Shoes — E-Commerce Platform

**Project specification and technical design**

| | |
|---|---|
| Client | Xtreme Shoes (multi-brand footwear retailer) |
| Document owner | Harsh Srivastava |
| Stack | Next.js (App Router) · TypeScript · Supabase · Vercel |
| Status | Draft v1.0 — 28 Nov 2026 |

---

## Table of Contents

1. [Overview & Goals](#1-overview--goals)
2. [Assumptions & Decisions](#2-assumptions--decisions)
3. [Tech Stack](#3-tech-stack)
4. [System Architecture](#4-system-architecture)
5. [User Roles & Permissions](#5-user-roles--permissions)
6. [Feature List — Storefront](#6-feature-list--storefront)
7. [Feature List — Admin Dashboard](#7-feature-list--admin-dashboard)
8. [Page Map & Routing](#8-page-map--routing)
9. [Database Design](#9-database-design)
10. [Pricing & Discount Engine](#10-pricing--discount-engine)
11. [Cart, Checkout & Payment Flow](#11-cart-checkout--payment-flow)
12. [Inventory Management](#12-inventory-management)
13. [Order Lifecycle](#13-order-lifecycle)
14. [Authentication & Authorization](#14-authentication--authorization)
15. [Row Level Security (RLS) Policies](#15-row-level-security-rls-policies)
16. [File Storage (Product Images)](#16-file-storage-product-images)
17. [Server Layer: Actions, Route Handlers, DB Functions](#17-server-layer-actions-route-handlers-db-functions)
18. [Search, Filtering & Sorting](#18-search-filtering--sorting)
19. [Caching, Performance & Rendering Strategy](#19-caching-performance--rendering-strategy)
20. [SEO](#20-seo)
21. [Emails & Notifications](#21-emails--notifications)
22. [Security](#22-security)
23. [Project Structure](#23-project-structure)
24. [Environment Variables](#24-environment-variables)
25. [Dev Workflow, CI/CD & Deployment](#25-dev-workflow-cicd--deployment)
26. [Testing Strategy](#26-testing-strategy)
27. [Monitoring, Logging & Backups](#27-monitoring-logging--backups)
28. [Milestones & Phases](#28-milestones--phases)
29. [Open Questions for the Client](#29-open-questions-for-the-client)

---

## 1. Overview & Goals

Xtreme Shoes sells footwear across categories (formal, casual, sports, sneakers, sandals, slippers, boots) and brands (Nike, Puma, Adidas, plus local and in-house brands). The platform has two halves:

1. **Storefront.** Customers browse the catalogue, filter by brand, category, size, colour, price and gender, view product details, add to cart, and check out with online payment or cash on delivery.
2. **Admin dashboard.** The owner and staff manage products, variants (size × colour), stock, images, prices, discounts and coupons, orders, customers and homepage content, without a developer.

### Goals

- Fast, mobile-first storefront. Most traffic will be mobile, so the targets are LCP < 2.5s and CLS < 0.1 on 4G.
- The owner can run the whole catalogue alone: add a product with sizes and photos in under 3 minutes.
- Correct money and stock handling. No overselling, no client-side price trust, and payments confirmed by verified webhooks.
- Secure by default: RLS on every table, least privilege, audit trail for admin actions.
- Low running cost. Free or low tiers of Supabase and Vercel should cover launch traffic.

### Non-goals (v1)

- Multi-vendor marketplace (sellers listing their own stock)
- Native mobile apps (the PWA is enough for v1)
- Multi-currency or international shipping
- POS sync with the physical shop. Planned for phase 3; the schema is built so it can be added later.

---

## 2. Assumptions & Decisions

These are defaults chosen so work can start. Confirm them with the client (see [§29](#29-open-questions-for-the-client)).

| Topic | Decision | Reason |
|---|---|---|
| Market | India only, INR | Client is a local shop |
| Payment gateway | **Razorpay** (UPI, cards, netbanking, wallets) + **COD** | Standard in India; COD is expected for footwear |
| Prices | **Inclusive of GST**, stored as integer **paise** | No float rounding bugs; matches Indian retail display |
| Shipping | Flat rate with a free-shipping threshold (e.g. free above ₹999); manual fulfilment in v1 | Simple; Shiprocket integration in phase 2 |
| Guest checkout | Allowed (email + phone), with optional account creation | Higher conversion |
| Sizing | UK/India sizes as primary, US/EU shown in a size chart | Indian retail standard |
| Emails | Resend + React Email | Simple API, works well on Vercel |
| Images | Supabase Storage + Next.js `<Image>` optimisation | One vendor; CDN-cached |
| Returns | Return/exchange *request* flow in v1, refunds processed by admin | Exchanges for size are common for shoes |

---

## 3. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | **Next.js (App Router)**, React Server Components, TypeScript strict | Server Actions for mutations |
| Styling | Tailwind CSS + shadcn/ui (Radix primitives) | Accessible components; admin built fast |
| Forms & validation | React Hook Form + **Zod** | The same Zod schema validates on client *and* server |
| Client state | Zustand (cart drawer UI state only), TanStack Query (admin tables) | The server is the source of truth for the cart |
| Database | **Supabase Postgres** | Migrations via Supabase CLI |
| Auth | **Supabase Auth** (email OTP / magic link, Google OAuth, phone OTP optional) | `@supabase/ssr` for cookie sessions |
| Storage | **Supabase Storage** | `product-images` (public), `invoices` (private) |
| Background jobs | Supabase **pg_cron** + **Edge Functions** | Releasing expired stock reservations, abandoned-cart emails |
| Payments | Razorpay Orders API + Checkout.js + webhooks | Signature verified server-side |
| Email | Resend + React Email templates | Transactional only |
| Hosting | **Vercel** (Production + Preview per PR) | Edge middleware for auth gating |
| Analytics | Vercel Analytics + Speed Insights; optional GA4 / Meta Pixel | Pixel for the client's ads |
| Error tracking | Sentry | Frontend + server actions + webhooks |
| Rate limiting | Upstash Redis (`@upstash/ratelimit`) | Login, coupon apply, checkout, webhooks |
| Testing | Vitest, Playwright, pgTAP (RLS tests) | See [§26](#26-testing-strategy) |

---

## 4. System Architecture

### 4.1 High-level diagram

```mermaid
flowchart LR
    subgraph Client["Browser / PWA"]
        SF[Storefront UI]
        AD[Admin Dashboard UI]
        RZP[Razorpay Checkout.js]
    end

    subgraph Vercel["Vercel"]
        MW[Middleware<br/>session refresh + /admin gate]
        RSC[Server Components<br/>catalog, PDP, account]
        SA[Server Actions<br/>cart, checkout, admin CRUD]
        RH[Route Handlers<br/>/api/webhooks/razorpay<br/>/api/revalidate]
    end

    subgraph Supabase["Supabase"]
        AUTH[Auth]
        PG[(Postgres + RLS)]
        FN[DB Functions<br/>place_order, apply_coupon,<br/>confirm_payment]
        ST[Storage<br/>product-images, invoices]
        CRON[pg_cron + Edge Functions]
    end

    EXT1[Razorpay]
    EXT2[Resend]

    SF --> MW --> RSC
    AD --> MW
    SF --> SA
    AD --> SA
    RSC --> PG
    SA --> PG
    SA --> FN
    SA --> ST
    SA --> AUTH
    RZP --> EXT1
    SA -->|create Razorpay order| EXT1
    EXT1 -->|webhook payment.captured| RH
    RH --> FN
    SA --> EXT2
    RH --> EXT2
    CRON --> PG
```

### 4.2 Key principles

1. **The server is the source of truth for money and stock.** The client sends `variant_id` and `quantity`, never a price. Totals are recomputed in Postgres at order time.
2. **Critical writes run in Postgres functions.** Placing an order, reserving stock, applying a coupon and confirming payment each run as a single transactional `plpgsql` function with row locks. Server Actions call them via `supabase.rpc()`. This keeps the logic atomic and race-free.
3. **Two Supabase clients:**
   - `createServerClient` (user's JWT, anon key). Used for anything the user does, so RLS applies.
   - `createAdminClient` (service role key). **Server-only**, used only in the webhook handler and cron jobs. It is never imported into client code; an ESLint rule and the `server-only` package enforce this.
4. **Admin actions are double-checked:** middleware blocks non-staff from `/admin`, every admin Server Action calls `requireRole('staff' | 'admin')`, and RLS policies enforce the same rules at the database level.
5. **Catalogue pages are cached; cart and checkout are dynamic.** Admin edits trigger tag-based revalidation ([§19](#19-caching-performance--rendering-strategy)).

### 4.3 How the pieces connect (one-line summary per flow)

| Flow | Path |
|---|---|
| Browse products | Browser → Vercel (cached RSC) → Postgres view `product_listings` |
| View product | Browser → RSC `/p/[slug]` → `products` + `product_variants` + `product_images` + active discounts |
| Add to cart | Client button → Server Action `addToCart` → `carts` / `cart_items` (cookie `cart_id` for guests) |
| Apply coupon | Server Action `applyCoupon` → RPC `validate_coupon` → stored on cart |
| Checkout | Server Action `placeOrder` → RPC `place_order` (locks stock, creates order `pending_payment`) → Razorpay Orders API → returns `razorpay_order_id` |
| Payment success | Razorpay → webhook `/api/webhooks/razorpay` → verify HMAC → RPC `confirm_payment` → order `paid` → email |
| Admin edits product | Admin form → Server Action → `products` update + `audit_logs` → `revalidateTag('product:slug')` |
| Image upload | Admin → signed upload URL (Server Action) → direct upload to Storage → row in `product_images` |
| Expired reservations | pg_cron every 5 min → `release_expired_reservations()` |

---

## 5. User Roles & Permissions

Roles live in `profiles.role` (enum `user_role`), mirrored into the JWT via a **custom access token hook** so middleware can read the role without a DB call.

| Capability | Guest | Customer | Staff | Admin (Owner) |
|---|:-:|:-:|:-:|:-:|
| Browse, search, view products | ✓ | ✓ | ✓ | ✓ |
| Cart & checkout | ✓ | ✓ | ✓ | ✓ |
| Order history, addresses, wishlist | — | ✓ | ✓ | ✓ |
| Write reviews (verified purchase) | — | ✓ | ✓ | ✓ |
| Access `/admin` | — | — | ✓ | ✓ |
| Create/edit products, stock, images | — | — | ✓ | ✓ |
| Delete / archive products | — | — | — | ✓ |
| Change prices, create discounts/coupons | — | — | configurable* | ✓ |
| Manage orders (status, fulfil, cancel) | — | — | ✓ | ✓ |
| Issue refunds | — | — | — | ✓ |
| Manage staff & store settings | — | — | — | ✓ |
| View audit log & analytics | — | — | analytics only | ✓ |

\* Controlled by a `staff_can_edit_prices` flag in `store_settings`.

---

## 6. Feature List — Storefront

### 6.1 Global

- Header: logo, search bar with suggestions, category mega-menu (Men / Women / Kids → Formal / Casual / Sports / Sneakers / Sandals …), brand menu, wishlist icon, account, cart icon with count
- Announcement bar (admin-editable, e.g. "Free shipping above ₹999")
- Slide-out cart drawer
- Footer: links, policies (shipping, returns, privacy, terms), contact, WhatsApp button, social links, store address with map link
- Mobile bottom nav (Home, Categories, Search, Wishlist, Cart)
- PWA manifest (installable)
- Cookie / analytics consent banner

### 6.2 Landing page (`/`)

All sections are admin-managed through `homepage_sections` and `banners`:

1. **Hero carousel.** Banners with image (separate desktop and mobile versions), headline, CTA link, schedule (start/end dates).
2. **Shop by category.** Tiles: Formal, Casual, Sports, Sneakers, Sandals, Kids.
3. **Shop by brand.** Logo strip: Nike, Puma, Adidas, local brands.
4. **New arrivals.** Product carousel (latest `published_at`).
5. **On sale / deals.** Products with an active discount, with a countdown if the sale has an end date.
6. **Best sellers.** By units sold in the last 30 days (materialised view, refreshed hourly).
7. **Featured collection.** E.g. "Wedding Season Formals", picked by admin.
8. **Trust strip.** Easy exchange, COD available, genuine products, secure payment.
9. **Store info / visit us.** Physical store address, hours.
10. **Instagram / reviews strip** (optional).

### 6.3 Catalogue / listing pages

Routes: `/shop`, `/c/[category]`, `/b/[brand]`, `/collections/[slug]`, `/sale`, `/search?q=`

- **Filters** (URL-driven, so they are shareable and SEO-friendly): category, brand, gender, size (only sizes in stock), colour (swatches), price range slider, discount % (10%+, 25%+, 50%+), material, occasion, "in stock only"
- **Sort:** relevance, newest, price low→high, price high→low, biggest discount, best selling
- Product card: primary image (secondary image on hover), brand, name, price, struck-through MRP, discount badge, "Only 2 left" indicator, wishlist heart, colour dots
- Pagination with "Load more" (cursor-based), item count
- Empty state with suggestions
- Breadcrumbs

### 6.4 Product detail page (`/p/[slug]`)

- Image gallery: multiple images per colour, zoom on desktop, swipe on mobile, optional video
- Brand, name, rating summary
- Price block: selling price, MRP struck through, "You save ₹X (Y%)", "Inclusive of all taxes"
- **Colour selector.** Switching colour changes the gallery and available sizes.
- **Size selector.** Out-of-stock sizes are disabled; a "Notify me" option for out-of-stock sizes; size chart modal (UK/US/EU/cm).
- Quantity selector (capped at stock and `max_qty_per_order`)
- **Add to cart** and **Buy now** (sticky on mobile)
- Delivery estimate by pincode (v1: static rules; phase 2: courier API) and a COD availability check
- Offers section: applicable coupon codes shown ("Use XTREME10 for 10% off")
- Accordion tabs: Description, Specifications (upper material, sole, closure, occasion, care), Shipping & Returns
- Reviews: list, rating breakdown, photo reviews, "Write a review" (verified buyers only)
- "You may also like" (same category and brand) and "Recently viewed" (localStorage)
- Structured data (JSON-LD `Product`, `Offer`, `AggregateRating`)

### 6.5 Cart (`/cart` + drawer)

- Line items: image, name, colour, size, unit price, quantity stepper, line total, remove, move to wishlist
- Live stock validation. If stock dropped, show "Only 1 left — quantity updated".
- Price change notice if the price changed since the item was added
- Coupon input with clear success and error messages
- Summary: subtotal (MRP), product discounts, coupon discount, shipping, **total**, "You saved ₹X"
- Free shipping progress bar ("Add ₹230 more for free shipping")
- Guest cart persists via an httpOnly `cart_id` cookie; it **merges** into the user's cart on login

### 6.6 Checkout (`/checkout`)

Single page, step by step:

1. **Contact:** email, phone (guest) or logged-in details
2. **Shipping address:** saved addresses or a new one; pincode auto-fills city and state (India Post pincode lookup or a static table)
3. **Delivery method:** standard (express in phase 2)
4. **Payment method:** Razorpay (UPI / card / netbanking / wallet) or COD (with optional COD fee and COD limit, e.g. orders ≤ ₹5,000)
5. **Review & place order:** final server-calculated totals, terms checkbox

After this:
- Order confirmation page `/order/[orderNumber]/success` with summary
- Payment failure page with a "Retry payment" option (same order, new Razorpay attempt)

### 6.7 Customer account (`/account`)

- Login / signup (email OTP, Google, optional phone OTP)
- Profile (name, phone)
- Address book (CRUD, default address)
- Orders list and detail: status timeline, tracking link, download invoice (PDF), cancel (before shipped), **request return / exchange** (within N days of delivery)
- Wishlist
- Reviews written
- "Back in stock" subscriptions

### 6.8 Static & policy pages

About, Contact (form → email + `contact_messages` table), Store locator, Size guide, Shipping policy, Return & exchange policy, Privacy policy, Terms, FAQ. All editable from admin as markdown in `pages`.

---

## 7. Feature List — Admin Dashboard

Route: `/admin`. Separate layout, sidebar navigation, protected by middleware and role checks.

### 7.1 Dashboard home

- KPI cards: today's / 7-day / 30-day revenue, order count, average order value, new customers
- Revenue chart (daily, last 30 days)
- Orders needing action: pending COD confirmation, paid but unfulfilled, return requests
- **Low stock alerts** (variants below `low_stock_threshold`)
- Top selling products and brands
- Recent orders table

### 7.2 Products

**Product list**
- Table: thumbnail, name, brand, category, price range, total stock, status (draft / active / archived), updated at
- Search, filter by brand / category / status / stock level, sort
- Bulk actions: publish, unpublish, archive, delete, apply discount, change category, export CSV
- **CSV import** for bulk product upload (with validation preview and error report per row)

**Create / edit product**
- Basic: name, slug (auto-generated, editable), brand, category (multi-level), gender, tags, short and long description (rich text editor, Tiptap)
- Attributes: upper material, sole material, closure type, occasion, heel height, care instructions, country of origin, HSN code (GST)
- **Pricing:** MRP (`compare_at_price`) and selling price at product level; optional override per variant; cost price (private, used for margin reports)
- **Variants:** define options (Colour, Size) and auto-generate the variant matrix (e.g. 3 colours × 7 sizes = 21 variants). Per variant: SKU (auto-generated, editable), barcode, stock, price override, active toggle.
- **Images:** drag-and-drop multi-upload, reorder by drag, assign images to a colour, set primary, alt text, client-side compression before upload, max size 5 MB, types jpg/png/webp/avif
- SEO: meta title, meta description, OG image (defaults from product)
- Status: Draft / Active / Archived; optional scheduled publish time
- Flags: featured, new arrival, best-seller override
- Related products picker
- **Preview** link (draft preview via signed token)
- Autosave draft and unsaved-changes warning

**Delete vs archive.** "Delete" is a **soft delete**: `archived_at` is set and the product disappears from the store. Order history keeps working because `order_items` store a snapshot. Hard delete is allowed only if the product has never been ordered, and only for the admin role.

### 7.3 Inventory

- Grid view of all variants: product, colour, size, SKU, stock, reserved, available
- Inline stock edit and bulk stock adjust (+/−, with a reason: restock, damage, correction, offline sale)
- Every change writes to `inventory_movements` (full history)
- Low stock threshold per variant and a global default
- Export stock report CSV

### 7.4 Pricing & discounts

**Quick price editing**
- Inline price edit in the product table
- **Bulk price update:** select products, or filter by brand/category, then set price, change by %, or change by ₹, with a preview of old → new before confirming
- `price_history` table records every change (who, when, old, new)

**Automatic discounts (sales)** — no code needed
- Scope: specific products, variants, categories, brands, collections, or the entire store
- Type: percentage or fixed amount off
- Schedule: start and end datetime (e.g. Diwali sale 5–10 Nov)
- Priority (when several apply, the best for the customer wins; see [§10](#10-pricing--discount-engine))
- Show sale badge and countdown toggle

**Coupon codes**
- Code (e.g. `XTREME10`), description
- Type: percentage (with optional max discount cap), fixed amount, free shipping, Buy X Get Y (phase 2)
- Conditions: minimum cart value, minimum quantity, applicable products / brands / categories, excluded products (e.g. exclude Nike if margins are thin), first order only, specific customers
- Limits: total usage limit, per-customer limit, start and end dates
- Stackable with automatic discounts: yes/no
- Usage stats: times used, revenue generated

### 7.5 Catalogue structure

- **Categories:** tree (Men → Formal → Oxfords), image, description, sort order, SEO fields
- **Brands:** name, logo, banner, description, "is local brand" flag, sort order
- **Collections:** manual (hand-picked products) or rule-based (e.g. tag = "wedding")
- **Attributes / options:** manage colour list (name + hex swatch) and size list (UK sizes, sort order)
- **Size charts:** per brand or category, assignable to products

### 7.6 Orders

- List: order number, date, customer, total, payment method, payment status, fulfilment status; filters by status, date range, payment method; search by order number / phone / email
- Order detail:
  - Items with snapshot (name, variant, price at purchase), customer info, addresses, payment details (Razorpay payment ID), coupon used
  - Status actions: **Confirm (COD)** → **Packed** → **Shipped** (enter courier and tracking number) → **Delivered**; **Cancel** (restocks automatically)
  - Status timeline with timestamp and who changed it
  - Internal notes
  - Print invoice / packing slip (PDF)
  - Refund (full or partial) via the Razorpay Refunds API, admin only
- Return / exchange requests: approve, reject, mark received, restock, then refund or create the exchange order
- Export orders CSV (for accounting / GST)

### 7.7 Customers

- List: name, email, phone, orders count, total spent, joined date
- Detail: orders, addresses, notes, block / unblock
- Export CSV (respecting privacy; admin only)

### 7.8 Content (CMS-lite)

- **Banners / hero slides:** image desktop + mobile, link, schedule, order
- **Homepage sections:** reorder, toggle, choose which collection each carousel shows
- Announcement bar text and link
- Static pages (markdown editor)
- Navigation menu editor (phase 2; v1 uses categories automatically)

### 7.9 Reviews

- Moderation queue: approve / reject / reply; reviews are hidden until approved (configurable)

### 7.10 Settings (admin only)

- Store info: name, logo, contact, address, GSTIN, invoice prefix
- Shipping: flat rate, free-shipping threshold, serviceable pincodes (optional), COD on/off, COD fee, COD max order value
- Payments: Razorpay keys stay in **env vars, not the DB**; only the mode (test/live) is shown here
- Tax: GST rate per category (footwear slabs) for invoice breakdown
- Staff: invite by email, assign role, revoke
- Permissions toggles (e.g. `staff_can_edit_prices`)
- Email notifications: which events email the owner

### 7.11 Audit log

- Every admin mutation: actor, action (`product.update`, `price.bulk_update`, `order.status_change`, `coupon.create` …), entity, before/after JSON diff, IP, timestamp
- Filterable, read-only, admin only

### 7.12 Reports (phase 1.5)

- Sales by day / brand / category / product
- Discount and coupon impact
- Margin report (uses cost price)
- Stock valuation
- GST summary export

---

## 8. Page Map & Routing

```
app/
├── (store)/
│   ├── page.tsx                         → /               Landing
│   ├── shop/page.tsx                    → /shop           All products
│   ├── c/[...slug]/page.tsx             → /c/men/formal   Category (nested)
│   ├── b/[brand]/page.tsx               → /b/nike         Brand
│   ├── collections/[slug]/page.tsx      → /collections/wedding
│   ├── sale/page.tsx                    → /sale
│   ├── search/page.tsx                  → /search?q=
│   ├── p/[slug]/page.tsx                → /p/nike-air-max-90  Product detail
│   ├── cart/page.tsx                    → /cart
│   ├── checkout/page.tsx                → /checkout
│   ├── order/[orderNumber]/success/page.tsx
│   ├── order/[orderNumber]/failed/page.tsx
│   ├── account/
│   │   ├── page.tsx                     → profile
│   │   ├── orders/page.tsx
│   │   ├── orders/[orderNumber]/page.tsx
│   │   ├── addresses/page.tsx
│   │   └── wishlist/page.tsx
│   ├── login/page.tsx
│   └── pages/[slug]/page.tsx            → /pages/return-policy
├── admin/
│   ├── layout.tsx                       (role gate + sidebar)
│   ├── page.tsx                         Dashboard
│   ├── products/page.tsx
│   ├── products/new/page.tsx
│   ├── products/[id]/page.tsx
│   ├── products/import/page.tsx
│   ├── inventory/page.tsx
│   ├── categories/page.tsx
│   ├── brands/page.tsx
│   ├── collections/page.tsx
│   ├── discounts/page.tsx               automatic discounts
│   ├── coupons/page.tsx
│   ├── orders/page.tsx
│   ├── orders/[id]/page.tsx
│   ├── returns/page.tsx
│   ├── customers/page.tsx
│   ├── customers/[id]/page.tsx
│   ├── reviews/page.tsx
│   ├── content/banners/page.tsx
│   ├── content/homepage/page.tsx
│   ├── content/pages/page.tsx
│   ├── reports/page.tsx
│   ├── audit-log/page.tsx
│   └── settings/page.tsx
├── api/
│   ├── webhooks/razorpay/route.ts       POST, signature-verified
│   ├── revalidate/route.ts              POST, secret-protected (used by DB triggers if needed)
│   └── invoices/[orderId]/route.ts      GET, auth-checked PDF stream
├── auth/callback/route.ts               Supabase OAuth / magic link callback
├── sitemap.ts
├── robots.ts
└── middleware.ts
```

---

## 9. Database Design

### 9.1 Entity relationship overview

```mermaid
erDiagram
    profiles ||--o{ addresses : has
    profiles ||--o{ orders : places
    profiles ||--o| carts : owns
    profiles ||--o{ wishlist_items : saves
    profiles ||--o{ reviews : writes

    brands ||--o{ products : makes
    categories ||--o{ products : contains
    categories ||--o{ categories : parent_of
    products ||--o{ product_variants : has
    products ||--o{ product_images : has
    products }o--o{ collections : in
    colors ||--o{ product_variants : colour
    sizes ||--o{ product_variants : size

    carts ||--o{ cart_items : contains
    product_variants ||--o{ cart_items : referenced
    coupons ||--o{ carts : applied_to

    orders ||--o{ order_items : contains
    orders ||--o{ payments : paid_by
    orders ||--o{ order_status_history : tracks
    orders ||--o{ return_requests : may_have
    product_variants ||--o{ order_items : snapshot_of
    product_variants ||--o{ inventory_movements : logs
    product_variants ||--o{ stock_reservations : reserved

    discounts ||--o{ discount_targets : applies_to
    coupons ||--o{ coupon_redemptions : used_in
```

### 9.2 Conventions

- Primary keys: `uuid default gen_random_uuid()`
- Money: `integer` in **paise** (₹1,299.00 = `129900`). Columns end in `_paise`.
- Timestamps: `timestamptz`, `created_at default now()`, `updated_at` maintained by trigger
- Soft delete: `archived_at timestamptz null`
- Enums as Postgres `enum` types
- Every table has RLS **enabled**, no exceptions
- Slugs: `citext unique`
- Migrations in `supabase/migrations/*.sql`, generated types via `supabase gen types typescript`

### 9.3 Enums

```sql
create type user_role         as enum ('customer', 'staff', 'admin');
create type product_status    as enum ('draft', 'active', 'archived');
create type gender            as enum ('men', 'women', 'unisex', 'kids');
create type discount_type     as enum ('percentage', 'fixed');
create type coupon_type       as enum ('percentage', 'fixed', 'free_shipping');
create type payment_method    as enum ('razorpay', 'cod');
create type payment_status    as enum ('pending', 'authorized', 'captured', 'failed', 'refunded', 'partially_refunded');
create type order_status      as enum ('pending_payment', 'placed', 'confirmed', 'packed', 'shipped', 'delivered',
                                       'cancelled', 'return_requested', 'returned', 'refunded');
create type movement_reason   as enum ('restock', 'sale', 'cancel_restock', 'return_restock', 'damage',
                                       'correction', 'offline_sale', 'initial');
create type return_status     as enum ('requested', 'approved', 'rejected', 'received', 'refunded', 'exchanged');
```

### 9.4 Tables

#### Users & profiles

```sql
create table profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text,
  phone         text,
  role          user_role not null default 'customer',
  is_blocked    boolean not null default false,
  marketing_opt_in boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
-- Trigger on auth.users insert → create profile row.
-- Role can only be changed by admin (enforced by RLS + column-level check trigger).

create table addresses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles(id) on delete cascade,
  full_name     text not null,
  phone         text not null,
  line1         text not null,
  line2         text,
  landmark      text,
  city          text not null,
  state         text not null,
  pincode       text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default    boolean not null default false,
  created_at    timestamptz not null default now()
);
```

#### Catalogue

```sql
create table brands (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          citext unique not null,
  logo_url      text,
  banner_url    text,
  description   text,
  is_local      boolean not null default false,
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

create table categories (
  id            uuid primary key default gen_random_uuid(),
  parent_id     uuid references categories(id) on delete restrict,
  name          text not null,
  slug          citext not null,
  path          text not null,             -- 'men/formal/oxfords' (maintained by trigger)
  image_url     text,
  description   text,
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  seo_title     text,
  seo_description text,
  unique (parent_id, slug)
);

create table colors (
  id            uuid primary key default gen_random_uuid(),
  name          text unique not null,      -- 'Black', 'Tan'
  hex           text not null check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order    int not null default 0
);

create table sizes (
  id            uuid primary key default gen_random_uuid(),
  label         text unique not null,      -- 'UK 7'
  uk            numeric(3,1),
  us            numeric(3,1),
  eu            numeric(3,1),
  cm            numeric(4,1),
  sort_order    int not null default 0
);

create table products (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  slug                  citext unique not null,
  brand_id              uuid not null references brands(id),
  category_id           uuid not null references categories(id),
  gender                gender not null,
  short_description     text,
  description_html      text,              -- sanitised on save (DOMPurify server-side)
  attributes            jsonb not null default '{}',  -- material, sole, closure, occasion...
  tags                  text[] not null default '{}',
  hsn_code              text,
  gst_rate              numeric(4,2),      -- for invoice breakdown
  base_price_paise      int not null check (base_price_paise > 0),      -- selling price
  compare_at_price_paise int check (compare_at_price_paise is null or compare_at_price_paise >= base_price_paise), -- MRP
  cost_price_paise      int,               -- private; hidden from public via view + column privileges
  max_qty_per_order     int not null default 5,
  status                product_status not null default 'draft',
  is_featured           boolean not null default false,
  is_new_arrival        boolean not null default false,
  size_chart_id         uuid references size_charts(id),
  seo_title             text,
  seo_description       text,
  published_at          timestamptz,
  archived_at           timestamptz,
  search_vector         tsvector generated always as (
                          setweight(to_tsvector('simple', coalesce(name,'')), 'A') ||
                          setweight(to_tsvector('simple', array_to_string(tags,' ')), 'B') ||
                          setweight(to_tsvector('simple', coalesce(short_description,'')), 'C')
                        ) stored,
  created_by            uuid references profiles(id),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index on products using gin (search_vector);
create index on products using gin (name gin_trgm_ops);
create index on products (brand_id) where status = 'active';
create index on products (category_id) where status = 'active';

create table product_variants (
  id                uuid primary key default gen_random_uuid(),
  product_id        uuid not null references products(id) on delete cascade,
  color_id          uuid references colors(id),
  size_id           uuid references sizes(id),
  sku               text unique not null,
  barcode           text,
  price_paise       int,                    -- null = use product base price
  compare_at_price_paise int,
  stock_on_hand     int not null default 0 check (stock_on_hand >= 0),
  stock_reserved    int not null default 0 check (stock_reserved >= 0),
  low_stock_threshold int,
  is_active         boolean not null default true,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (product_id, color_id, size_id),
  check (stock_reserved <= stock_on_hand)
);
-- available = stock_on_hand - stock_reserved

create table product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products(id) on delete cascade,
  color_id      uuid references colors(id),   -- null = all colours
  storage_path  text not null,                -- 'products/{product_id}/{uuid}.webp'
  alt_text      text,
  width         int,
  height        int,
  sort_order    int not null default 0,
  is_primary    boolean not null default false
);

create table collections (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  slug          citext unique not null,
  description   text,
  image_url     text,
  rule          jsonb,                       -- null = manual; else {"tags":["wedding"]} etc.
  is_active     boolean not null default true,
  sort_order    int not null default 0
);

create table collection_products (
  collection_id uuid references collections(id) on delete cascade,
  product_id    uuid references products(id) on delete cascade,
  sort_order    int not null default 0,
  primary key (collection_id, product_id)
);

create table size_charts (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  data          jsonb not null              -- rows/columns table
);

create table related_products (
  product_id    uuid references products(id) on delete cascade,
  related_id    uuid references products(id) on delete cascade,
  primary key (product_id, related_id)
);

create table price_history (
  id            bigint generated always as identity primary key,
  product_id    uuid references products(id) on delete cascade,
  variant_id    uuid references product_variants(id) on delete cascade,
  old_price_paise int,
  new_price_paise int,
  changed_by    uuid references profiles(id),
  changed_at    timestamptz not null default now()
);
-- Populated by trigger on products/product_variants price columns.
```

#### Inventory

```sql
create table inventory_movements (
  id            bigint generated always as identity primary key,
  variant_id    uuid not null references product_variants(id) on delete cascade,
  delta         int not null,               -- +10 restock, -1 sale
  reason        movement_reason not null,
  order_id      uuid references orders(id),
  note          text,
  actor_id      uuid references profiles(id),
  created_at    timestamptz not null default now()
);

create table stock_reservations (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id) on delete cascade,
  variant_id    uuid not null references product_variants(id),
  quantity      int not null check (quantity > 0),
  expires_at    timestamptz not null,       -- now() + 15 min for online payments
  released_at   timestamptz
);

create table stock_alerts (                 -- "notify me when back in stock"
  id            uuid primary key default gen_random_uuid(),
  variant_id    uuid not null references product_variants(id) on delete cascade,
  email         citext not null,
  user_id       uuid references profiles(id),
  notified_at   timestamptz,
  unique (variant_id, email)
);
```

#### Discounts & coupons

```sql
create table discounts (                    -- automatic sales
  id            uuid primary key default gen_random_uuid(),
  name          text not null,              -- 'Diwali Sale'
  type          discount_type not null,
  value         int not null check (value > 0),  -- percent (1–90) or paise
  applies_to_all boolean not null default false,
  starts_at     timestamptz not null,
  ends_at       timestamptz,
  priority      int not null default 0,
  show_countdown boolean not null default false,
  is_active     boolean not null default true,
  created_by    uuid references profiles(id),
  created_at    timestamptz not null default now(),
  check (type <> 'percentage' or value between 1 and 90)
);

create table discount_targets (
  discount_id   uuid references discounts(id) on delete cascade,
  target_type   text not null check (target_type in ('product','variant','category','brand','collection')),
  target_id     uuid not null,
  primary key (discount_id, target_type, target_id)
);

create table coupons (
  id                    uuid primary key default gen_random_uuid(),
  code                  citext unique not null,
  description           text,
  type                  coupon_type not null,
  value                 int not null default 0,
  max_discount_paise    int,               -- cap for percentage coupons
  min_cart_paise        int not null default 0,
  min_quantity          int not null default 1,
  first_order_only      boolean not null default false,
  usage_limit_total     int,
  usage_limit_per_user  int default 1,
  times_used            int not null default 0,
  stackable_with_sale   boolean not null default true,
  starts_at             timestamptz not null default now(),
  ends_at               timestamptz,
  is_active             boolean not null default true,
  scope                 jsonb not null default '{}', -- {"brand_ids":[],"category_ids":[],"product_ids":[],"exclude_product_ids":[]}
  created_by            uuid references profiles(id),
  created_at            timestamptz not null default now()
);

create table coupon_redemptions (
  id            uuid primary key default gen_random_uuid(),
  coupon_id     uuid not null references coupons(id),
  order_id      uuid not null references orders(id) on delete cascade,
  user_id       uuid references profiles(id),
  email         citext not null,
  discount_paise int not null,
  created_at    timestamptz not null default now(),
  unique (coupon_id, order_id)
);
```

#### Cart

```sql
create table carts (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid unique references profiles(id) on delete cascade, -- null for guest
  guest_token_hash text unique,            -- sha256 of the httpOnly cookie token
  coupon_id     uuid references coupons(id),
  updated_at    timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  check (user_id is not null or guest_token_hash is not null)
);

create table cart_items (
  id            uuid primary key default gen_random_uuid(),
  cart_id       uuid not null references carts(id) on delete cascade,
  variant_id    uuid not null references product_variants(id) on delete cascade,
  quantity      int not null check (quantity between 1 and 10),
  price_at_add_paise int not null,          -- only for "price changed" notice, never charged
  added_at      timestamptz not null default now(),
  unique (cart_id, variant_id)
);
```

> Guest carts are accessed **only through server actions using the service client after the cookie token is verified**, because RLS cannot see an anonymous cookie. Logged-in carts use the user client with RLS (`user_id = auth.uid()`).

#### Orders & payments

```sql
create table orders (
  id                    uuid primary key default gen_random_uuid(),
  order_number          text unique not null,       -- 'XS-2026-000123' via sequence
  user_id               uuid references profiles(id),
  email                 citext not null,
  phone                 text not null,
  status                order_status not null default 'pending_payment',
  payment_method        payment_method not null,
  payment_status        payment_status not null default 'pending',
  shipping_address      jsonb not null,             -- snapshot
  billing_address       jsonb,
  subtotal_paise        int not null,               -- sum of selling prices before coupon
  mrp_total_paise       int not null,
  product_discount_paise int not null default 0,
  coupon_id             uuid references coupons(id),
  coupon_code           text,
  coupon_discount_paise int not null default 0,
  shipping_paise        int not null default 0,
  cod_fee_paise         int not null default 0,
  total_paise           int not null check (total_paise >= 0),
  tax_breakdown         jsonb,                      -- GST split for invoice
  courier_name          text,
  tracking_number       text,
  tracking_url          text,
  notes_internal        text,
  customer_note         text,
  placed_at             timestamptz,
  shipped_at            timestamptz,
  delivered_at          timestamptz,
  cancelled_at          timestamptz,
  cancel_reason         text,
  idempotency_key       uuid unique not null,       -- from client, stops double submit
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index on orders (user_id, created_at desc);
create index on orders (status, created_at desc);

create table order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references orders(id) on delete cascade,
  variant_id        uuid references product_variants(id) on delete set null,
  product_id        uuid references products(id) on delete set null,
  -- snapshot so history survives product edits/deletes:
  product_name      text not null,
  brand_name        text not null,
  sku               text not null,
  color_name        text,
  size_label        text,
  image_path        text,
  unit_mrp_paise    int not null,
  unit_price_paise  int not null,      -- after automatic discount
  quantity          int not null check (quantity > 0),
  line_total_paise  int not null,
  coupon_share_paise int not null default 0,   -- prorated, for partial refunds
  hsn_code          text,
  gst_rate          numeric(4,2)
);

create table payments (
  id                    uuid primary key default gen_random_uuid(),
  order_id              uuid not null references orders(id) on delete cascade,
  provider              text not null default 'razorpay',
  provider_order_id     text unique,       -- order_XXXX
  provider_payment_id   text unique,       -- pay_XXXX
  amount_paise          int not null,
  status                payment_status not null default 'pending',
  method                text,              -- upi / card / netbanking
  raw_event             jsonb,             -- last verified webhook payload
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table refunds (
  id                    uuid primary key default gen_random_uuid(),
  order_id              uuid not null references orders(id),
  payment_id            uuid references payments(id),
  provider_refund_id    text unique,
  amount_paise          int not null check (amount_paise > 0),
  reason                text,
  status                text not null default 'pending',
  created_by            uuid references profiles(id),
  created_at            timestamptz not null default now()
);

create table order_status_history (
  id            bigint generated always as identity primary key,
  order_id      uuid not null references orders(id) on delete cascade,
  from_status   order_status,
  to_status     order_status not null,
  actor_id      uuid references profiles(id),   -- null = system/webhook
  note          text,
  created_at    timestamptz not null default now()
);

create table return_requests (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id),
  order_item_id uuid not null references order_items(id),
  user_id       uuid references profiles(id),
  type          text not null check (type in ('return','exchange')),
  reason        text not null,
  exchange_variant_id uuid references product_variants(id),
  photos        text[] default '{}',
  status        return_status not null default 'requested',
  admin_note    text,
  created_at    timestamptz not null default now()
);

create table webhook_events (               -- idempotency for webhooks
  id            text primary key,           -- provider event id
  provider      text not null,
  type          text not null,
  received_at   timestamptz not null default now(),
  processed_at  timestamptz
);
```

#### Engagement, content, settings, audit

```sql
create table wishlist_items (
  user_id     uuid references profiles(id) on delete cascade,
  product_id  uuid references products(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  user_id     uuid not null references profiles(id) on delete cascade,
  order_item_id uuid references order_items(id),   -- verified purchase
  rating      int not null check (rating between 1 and 5),
  title       text,
  body        text,
  photos      text[] default '{}',
  is_approved boolean not null default false,
  admin_reply text,
  created_at  timestamptz not null default now(),
  unique (product_id, user_id)
);

create table banners (
  id          uuid primary key default gen_random_uuid(),
  title       text,
  subtitle    text,
  image_desktop_path text not null,
  image_mobile_path  text,
  cta_label   text,
  cta_href    text,
  placement   text not null default 'hero',
  starts_at   timestamptz,
  ends_at     timestamptz,
  sort_order  int not null default 0,
  is_active   boolean not null default true
);

create table homepage_sections (
  id          uuid primary key default gen_random_uuid(),
  type        text not null,                -- 'hero','categories','brands','collection_carousel','new_arrivals','sale','best_sellers','trust','store_info'
  title       text,
  config      jsonb not null default '{}',  -- e.g. {"collection_id": "..."}
  sort_order  int not null default 0,
  is_active   boolean not null default true
);

create table pages (
  id          uuid primary key default gen_random_uuid(),
  slug        citext unique not null,
  title       text not null,
  body_md     text not null,
  updated_at  timestamptz not null default now()
);

create table store_settings (               -- single row
  id          int primary key default 1 check (id = 1),
  store_name  text not null default 'Xtreme Shoes',
  gstin       text,
  support_email text,
  support_phone text,
  whatsapp    text,
  address     jsonb,
  announcement_text text,
  announcement_href text,
  flat_shipping_paise int not null default 9900,
  free_shipping_min_paise int not null default 99900,
  cod_enabled boolean not null default true,
  cod_fee_paise int not null default 0,
  cod_max_order_paise int not null default 500000,
  return_window_days int not null default 7,
  low_stock_default int not null default 3,
  reviews_require_approval boolean not null default true,
  staff_can_edit_prices boolean not null default false,
  invoice_prefix text not null default 'XS',
  updated_at  timestamptz not null default now()
);

create table contact_messages (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  email       citext not null,
  phone       text,
  message     text not null,
  created_at  timestamptz not null default now(),
  handled     boolean not null default false
);

create table audit_logs (
  id          bigint generated always as identity primary key,
  actor_id    uuid references profiles(id),
  action      text not null,                -- 'product.update'
  entity_type text not null,
  entity_id   text,
  before      jsonb,
  after       jsonb,
  ip          inet,
  user_agent  text,
  created_at  timestamptz not null default now()
);
-- audit_logs: INSERT only via security definer function; no UPDATE/DELETE policy for anyone.
```

### 9.5 Views (read models for the storefront)

```sql
-- Public listing view: hides cost price, computes effective price & stock.
create view product_listings with (security_invoker = true) as
select
  p.id, p.slug, p.name, p.gender, p.tags, p.is_featured, p.is_new_arrival, p.published_at,
  b.name as brand_name, b.slug as brand_slug,
  c.path as category_path,
  min(coalesce(v.price_paise, p.base_price_paise))                  as min_price_paise,
  max(coalesce(v.compare_at_price_paise, p.compare_at_price_paise)) as mrp_paise,
  sum(greatest(v.stock_on_hand - v.stock_reserved, 0))              as available_stock,
  array_agg(distinct v.size_id)  filter (where v.stock_on_hand - v.stock_reserved > 0) as in_stock_size_ids,
  array_agg(distinct v.color_id) as color_ids,
  (select storage_path from product_images i where i.product_id = p.id order by is_primary desc, sort_order limit 1) as primary_image
from products p
join brands b on b.id = p.brand_id
join categories c on c.id = p.category_id
left join product_variants v on v.product_id = p.id and v.is_active
where p.status = 'active' and p.archived_at is null
group by p.id, b.name, b.slug, c.path;

-- Materialised view refreshed hourly by pg_cron:
-- best_sellers_30d (product_id, units_sold)
```

Final sale prices (after automatic discounts) are computed by the SQL function `effective_price(variant_id, at timestamptz)` (see §10), which both the listing query and `place_order` use, so the price shown always matches the price charged.

---

## 10. Pricing & Discount Engine

### 10.1 Price terms

| Term | Meaning |
|---|---|
| **MRP** (`compare_at_price`) | Printed maximum retail price, shown struck through |
| **Base price** | Shop's normal selling price (variant override → product base) |
| **Sale price** | Base price after the best active automatic discount |
| **Coupon discount** | Applied to the cart subtotal of eligible items |
| **Total** | Σ sale price × qty − coupon + shipping + COD fee |

### 10.2 Calculation order (single source: Postgres)

```
for each cart line:
    base      = variant.price_paise ?? product.base_price_paise
    discounts = active discounts where now() between starts_at and ends_at
                and target matches (variant | product | category incl. ancestors | brand | collection | all)
    best      = discount giving the LOWEST resulting price (tie → higher priority)
    sale      = max(base - amount(best), 1 paise)
    sale      = min(sale, base)            -- discount can never increase price
    line      = sale × qty

subtotal = Σ line

coupon (if any):
    validate: active, date window, usage limits (total & per user/email),
              min cart, min qty, first_order_only, scope
    eligible_subtotal = Σ line where item in coupon scope
                        (and, if !stackable_with_sale, item has no automatic discount)
    coupon_discount   = percentage → floor(eligible_subtotal × value / 100), capped at max_discount
                        fixed      → min(value, eligible_subtotal)
                        free_ship  → shipping = 0
    prorate coupon_discount across eligible lines (largest-remainder method) → order_items.coupon_share_paise

shipping = (subtotal - coupon_discount) >= free_shipping_min ? 0 : flat_shipping
cod_fee  = payment_method = 'cod' ? store_settings.cod_fee : 0
total    = subtotal - coupon_discount + shipping + cod_fee
```

### 10.3 Rules

- **One automatic discount per item** (the best one) and **at most one coupon per order**.
- Discount percentages are capped at 90% and the minimum price is ₹1. Admin UI warns if the sale price goes below cost price.
- All rounding is `floor` on discounts, so the customer never sees a fractional rupee and the store never under-charges due to rounding.
- Prices shown in the UI come from the same `effective_price()` function. At checkout, the cart is **re-priced**; if anything changed, the customer sees a notice before paying.
- Coupon validation is rate-limited (10 attempts / 10 min per IP + cart) to stop brute-forcing codes.

---

## 11. Cart, Checkout & Payment Flow

### 11.1 Cart lifecycle

```mermaid
sequenceDiagram
    participant U as Customer
    participant SA as Server Action
    participant DB as Postgres

    U->>SA: addToCart(variantId, qty)
    SA->>SA: Zod validate, rate limit
    SA->>DB: get or create cart (user_id or guest token hash)
    SA->>DB: check variant active & available >= qty
    SA->>DB: upsert cart_items (qty capped at max_qty_per_order)
    SA-->>U: updated cart summary (revalidatePath('/cart'))

    Note over U,DB: On login: mergeGuestCart() moves guest items into user cart (sum qty, cap at stock), deletes guest cart
```

### 11.2 Checkout & online payment

```mermaid
sequenceDiagram
    participant U as Browser
    participant SA as Server Action (Vercel)
    participant DB as Postgres (place_order RPC)
    participant RZ as Razorpay
    participant WH as Webhook Handler (Vercel)

    U->>SA: placeOrder({addressId|address, paymentMethod:'razorpay', idempotencyKey})
    SA->>DB: rpc place_order(cart_id, address, method, idem_key)
    Note over DB: BEGIN<br/>lock variant rows (FOR UPDATE)<br/>re-price every line, re-validate coupon<br/>check available stock<br/>insert orders (pending_payment) + order_items snapshot<br/>stock_reserved += qty, insert stock_reservations (expires 15 min)<br/>COMMIT
    DB-->>SA: order_id, total_paise
    SA->>RZ: POST /v1/orders {amount, currency:'INR', receipt: order_number}
    RZ-->>SA: razorpay_order_id
    SA->>DB: insert payments (pending, provider_order_id)
    SA-->>U: {razorpayOrderId, keyId, amount, prefill}
    U->>RZ: Razorpay Checkout.js modal (UPI / card)
    RZ-->>U: handler(response: payment_id, order_id, signature)
    U->>SA: verifyPayment(response)  [fast-path UX]
    SA->>SA: verify HMAC(order_id|payment_id, key_secret)
    SA-->>U: redirect /order/XS-.../success (shows "confirming" until webhook lands)

    RZ->>WH: POST webhook payment.captured (X-Razorpay-Signature)
    WH->>WH: verify HMAC(raw body, webhook_secret)
    WH->>DB: insert webhook_events(id) ON CONFLICT DO NOTHING (idempotent)
    WH->>DB: rpc confirm_payment(provider_order_id, payment_id, amount)
    Note over DB: check amount = order.total<br/>payments → captured<br/>orders → placed, payment_status captured<br/>stock_on_hand -= qty, stock_reserved -= qty<br/>reservation released, inventory_movements(sale)<br/>coupon times_used++, coupon_redemptions<br/>clear cart, status history
    WH->>WH: send confirmation email (Resend), owner notification
    WH-->>RZ: 200 OK
```

**Why both a client verify and a webhook?** The client callback gives instant UX, but it can be lost if the tab closes. The **webhook is the source of truth**. `confirm_payment` is idempotent, so whichever arrives first wins and the second is a no-op.

**Failure paths**
- `payment.failed` webhook → payment `failed`; order stays `pending_payment` so the customer can retry until the reservation expires.
- Reservation expires (15 min, pg_cron) → stock released, order → `cancelled` (reason "payment timeout").
- Webhook arrives after expiry (rare) → `confirm_payment` tries to re-reserve stock; if the stock is still there, the order is accepted. If not, the order is flagged `needs_attention` and an auto-refund is triggered.
- Amount mismatch → reject, log to Sentry, alert admin.

### 11.3 COD flow

1. `place_order` with `payment_method = 'cod'` checks that COD is enabled and the total is ≤ `cod_max_order_paise`.
2. Stock is **decremented immediately** (no expiry), order status `placed`, payment_status `pending`.
3. Optional: OTP or WhatsApp confirmation (phase 2). Until then, admin clicks **Confirm** in the dashboard, so fake orders can be filtered out.
4. On `delivered`, admin marks payment `captured` (cash collected).

### 11.4 Idempotency & double-submit protection

- The client generates `idempotencyKey` (uuid) when the checkout page loads; `orders.idempotency_key` is unique. A double click returns the same order.
- Webhooks are de-duplicated by event ID in `webhook_events`.
- The "Place order" button is disabled while pending, with a server-side rate limit as well.

---

## 12. Inventory Management

- **Stock lives on the variant** (colour × size). `available = stock_on_hand − stock_reserved`.
- **Every** stock change goes through one DB function `adjust_stock(variant_id, delta, reason, order_id?, note?)`. It locks the row, updates the stock and writes `inventory_movements`. Admin UI, orders, cancellations and returns all call it. Direct `UPDATE` on stock columns is revoked from the `authenticated` role.

| Event | on_hand | reserved | Movement |
|---|---|---|---|
| Admin restock +10 | +10 | — | `restock` |
| Online order placed | — | +q | (reservation row) |
| Payment captured | −q | −q | `sale` |
| Reservation expired | — | −q | — |
| COD order placed | −q | — | `sale` |
| Order cancelled after stock taken | +q | — | `cancel_restock` |
| Return received & restocked | +q | — | `return_restock` |
| Offline sale in physical shop | −q | — | `offline_sale` |

- Overselling is impossible because `place_order` uses `SELECT … FOR UPDATE` on the variant rows and the table has `check (stock_reserved <= stock_on_hand)`.
- **Low stock**: a trigger fires when available stock drops below the threshold → row in `admin_notifications` → dashboard badge and optional daily digest email.
- **Back in stock**: when stock goes from 0 to more than 0, the Edge Function emails `stock_alerts` subscribers.
- **Physical shop sync (phase 3):** the owner records offline sales via the admin "Quick sale" screen (scan barcode → −1). Later, a POS integration can call the same `adjust_stock`.

---

## 13. Order Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending_payment: online order created
    [*] --> placed: COD order created
    pending_payment --> placed: payment captured (webhook)
    pending_payment --> cancelled: reservation expired / user cancels
    placed --> confirmed: admin confirms
    placed --> cancelled: admin/customer cancels
    confirmed --> packed
    confirmed --> cancelled
    packed --> shipped: tracking added
    shipped --> delivered
    delivered --> return_requested: within return window
    return_requested --> returned: item received
    returned --> refunded
    cancelled --> refunded: if paid online
    delivered --> [*]
    refunded --> [*]
```

- Allowed transitions are enforced in a DB function `transition_order(order_id, to_status, note)`. Invalid transitions raise an exception, so the UI cannot put an order into an impossible state.
- Each transition writes `order_status_history`, sends a customer email (shipped with tracking, delivered, cancelled, refunded), and writes `audit_logs` when done by staff.
- Customers can cancel only from `placed` / `confirmed` (not after packed).
- Cancelling a paid online order triggers an automatic Razorpay refund (admin can switch this off).

---

## 14. Authentication & Authorization

### 14.1 Auth methods

- Email OTP / magic link (default, passwordless)
- Google OAuth
- Phone OTP (optional; needs an SMS provider such as Twilio or MSG91, configured in Supabase)
- Admin and staff accounts: email + password **with MFA (TOTP) required**, enforced by checking the `aal2` claim in middleware and RLS for admin routes

### 14.2 Session handling

- `@supabase/ssr` with httpOnly cookies; `middleware.ts` refreshes the session on every request
- Server code always uses `supabase.auth.getUser()` (validated with the Auth server) for authorization decisions, **never** just `getSession()` from cookies

### 14.3 Role in JWT

A **Custom Access Token Hook** (Postgres function) adds `user_role` to JWT claims from `profiles.role`. This is used in:
- **Middleware:** fast redirect away from `/admin` if role ∉ {staff, admin}
- **RLS helper:**

```sql
create function public.current_role() returns user_role
language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt() ->> 'user_role')::public.user_role, 'customer')
$$;

create function public.is_staff() returns boolean
language sql stable as $$ select public.current_role() in ('staff','admin') $$;

create function public.is_admin() returns boolean
language sql stable as $$ select public.current_role() = 'admin' $$;
```

> If the role is changed, the user's JWT updates on the next refresh (≤ 1 hour). For an immediate revoke, the admin "Remove staff" action also signs out that user's sessions via the Admin API.

### 14.4 Server Action guard

```ts
// lib/auth/require-role.ts
import 'server-only';
export async function requireRole(...roles: Role[]) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new AuthError('UNAUTHENTICATED');
  const role = user.app_metadata?.user_role ?? (await getRoleFromDb(user.id));
  if (!roles.includes(role)) throw new AuthError('FORBIDDEN');
  return { user, role, supabase };
}
```

All admin actions follow the same pattern: `requireRole` → Zod parse → DB call (RLS still enforced) → audit log → revalidate.

---

## 15. Row Level Security (RLS) Policies

**Every table has RLS enabled.** Summary:

| Table | Public (anon) | Customer | Staff | Admin |
|---|---|---|---|---|
| products, variants, images, brands, categories, collections, colors, sizes | SELECT where active/published | same | ALL | ALL |
| products.cost_price_paise | ✗ (column privilege revoked; public reads via view) | ✗ | ✓ | ✓ |
| discounts, discount_targets | SELECT active (needed for price display) | same | SELECT | ALL |
| coupons | ✗ (validated only through `validate_coupon` RPC) | ✗ | SELECT | ALL |
| profiles | ✗ | own row SELECT/UPDATE (not `role`) | SELECT | ALL |
| addresses | ✗ | own rows ALL | SELECT | SELECT |
| carts, cart_items | ✗ (guest via server) | own | ✗ | ✗ |
| orders, order_items | ✗ | own SELECT | SELECT/UPDATE via RPC | ALL via RPC |
| payments, refunds, webhook_events | ✗ | own order SELECT (limited cols) | SELECT | SELECT |
| reviews | SELECT approved | INSERT own (verified), UPDATE own | ALL | ALL |
| wishlist_items | ✗ | own ALL | ✗ | ✗ |
| banners, homepage_sections, pages, store_settings | SELECT | SELECT | UPDATE (content) | ALL |
| audit_logs | ✗ | ✗ | ✗ | SELECT only |
| inventory_movements | ✗ | ✗ | SELECT | SELECT |

Example policies:

```sql
alter table products enable row level security;

create policy "public read active products" on products
  for select using (status = 'active' and archived_at is null and published_at <= now());

create policy "staff read all products" on products
  for select using (public.is_staff());

create policy "staff write products" on products
  for insert with check (public.is_staff());
create policy "staff update products" on products
  for update using (public.is_staff()) with check (public.is_staff());

create policy "admin delete products" on products
  for delete using (public.is_admin());

-- Orders: customers see only their own
create policy "own orders" on orders
  for select using (user_id = auth.uid() or public.is_staff());

-- Profiles: users cannot escalate their role
create policy "update own profile" on profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from profiles where id = auth.uid()));
```

Price-sensitive mutations (`place_order`, `confirm_payment`, `adjust_stock`, `transition_order`) are `security definer` functions with `set search_path = ''`, explicit internal role checks, and `EXECUTE` granted only to the roles that need them (`confirm_payment` → `service_role` only).

**RLS is tested** with pgTAP in CI (see §26): e.g. "customer A cannot read customer B's order", "customer cannot set own role to admin", "anon cannot read coupons".

---

## 16. File Storage (Product Images)

### Buckets

| Bucket | Access | Content |
|---|---|---|
| `product-images` | public read, staff write | Product photos, brand logos, banners |
| `review-photos` | public read (approved), owner write to own folder | Customer review images |
| `return-photos` | private, owner + staff | Photos of damaged / wrong items |
| `invoices` | private, signed URLs | Generated invoice PDFs |

### Upload flow (admin)

1. Admin drops images. The client compresses and resizes them (`browser-image-compression`, max 2000 px, WebP, ~80% quality) and strips EXIF.
2. Server Action `createImageUploadUrl(productId, fileName, mime, size)`: `requireRole('staff')`, validates MIME (`image/jpeg|png|webp|avif`) and size ≤ 5 MB, returns `createSignedUploadUrl` for path `products/{productId}/{uuid}.webp`.
3. Browser uploads **directly to Supabase Storage** (bypasses Vercel's request body limit).
4. Server Action `attachImage(productId, path, colorId, alt)` inserts the `product_images` row and revalidates the product.
5. Deleting an image removes the row and the storage object (a server action does both; a nightly job cleans up orphans).

### Serving

- `next.config` `images.remotePatterns` allows the Supabase Storage host; `<Image>` handles responsive `srcset`, lazy loading and AVIF/WebP.
- Storage objects get `cacheControl: '31536000'` (immutable, because file names are UUIDs; a new image means a new path).

Storage policies example:

```sql
create policy "staff upload product images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_staff());

create policy "staff delete product images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and public.is_staff());
```

---

## 17. Server Layer: Actions, Route Handlers, DB Functions

### 17.1 Server Actions (`app/**/actions.ts` or `lib/actions/*`)

**Storefront**

| Action | Does |
|---|---|
| `addToCart(variantId, qty)` | Validate stock, upsert cart item |
| `updateCartItem(itemId, qty)` / `removeCartItem(itemId)` | |
| `applyCoupon(code)` / `removeCoupon()` | Calls `validate_coupon` RPC, stores `coupon_id` on cart |
| `getCartSummary()` | Calls `price_cart(cart_id)` RPC; used in cart, drawer, checkout |
| `placeOrder(input)` | `place_order` RPC → Razorpay order (if online) |
| `verifyPaymentClient(resp)` | HMAC check for instant UX |
| `retryPayment(orderNumber)` | New Razorpay order for an existing `pending_payment` order |
| `cancelMyOrder(orderId, reason)` | Ownership check → `transition_order` |
| `requestReturn(orderItemId, type, reason, photos)` | Within return window |
| `saveAddress` / `deleteAddress` / `setDefaultAddress` | |
| `toggleWishlist(productId)` | |
| `submitReview(productId, rating, body, photos)` | Verified-purchase check |
| `subscribeStockAlert(variantId, email)` | |
| `submitContactForm(data)` | Turnstile captcha + rate limit |

**Admin** (all: `requireRole` → Zod → DB → `audit_log` → `revalidateTag`)

| Area | Actions |
|---|---|
| Products | `createProduct`, `updateProduct`, `publishProduct`, `archiveProduct`, `deleteProduct` (admin), `duplicateProduct`, `bulkUpdateProducts`, `importProductsCsv` |
| Variants | `generateVariants(productId, colorIds, sizeIds)`, `updateVariant`, `deleteVariant` |
| Images | `createImageUploadUrl`, `attachImage`, `reorderImages`, `deleteImage`, `setPrimaryImage` |
| Pricing | `updatePrice`, `bulkUpdatePrices(filter, mode, value)` (with preview mode) |
| Inventory | `adjustStock`, `bulkAdjustStock`, `quickOfflineSale(sku)` |
| Discounts | `createDiscount`, `updateDiscount`, `toggleDiscount`, `deleteDiscount` |
| Coupons | `createCoupon`, `updateCoupon`, `toggleCoupon`, `deleteCoupon` |
| Catalogue | CRUD for categories, brands, collections, colors, sizes, size charts |
| Orders | `transitionOrder`, `addTracking`, `addInternalNote`, `refundOrder` (admin), `generateInvoice` |
| Returns | `approveReturn`, `rejectReturn`, `markReturnReceived`, `completeExchange` |
| Customers | `blockCustomer`, `unblockCustomer`, `addCustomerNote` |
| Content | banners, homepage sections, pages, announcement CRUD |
| Reviews | `approveReview`, `rejectReview`, `replyToReview` |
| Settings | `updateStoreSettings`, `inviteStaff`, `changeStaffRole`, `removeStaff` |

### 17.2 Route Handlers

| Route | Purpose | Protection |
|---|---|---|
| `POST /api/webhooks/razorpay` | `payment.captured`, `payment.failed`, `refund.processed` | HMAC-SHA256 of the raw body with webhook secret, timing-safe compare; event-ID dedupe; Node runtime |
| `GET /api/invoices/[orderId]` | Stream PDF | Owner or staff only |
| `POST /api/revalidate` | Revalidate tags from Supabase triggers / cron | Shared secret header |
| `GET /auth/callback` | Supabase code exchange | Validates `next` param (same-origin only, so no open redirect) |

### 17.3 Postgres functions (RPC)

| Function | Security | Caller |
|---|---|---|
| `effective_price(variant_id, at)` | invoker, stable | views, other functions |
| `price_cart(cart_id)` → lines + totals | definer | cart / checkout actions |
| `validate_coupon(cart_id, code, email)` | definer | `applyCoupon` |
| `place_order(cart_id, address, method, idem_key, email, phone)` | definer | `placeOrder` |
| `confirm_payment(provider_order_id, payment_id, amount)` | definer, **service_role only** | webhook |
| `fail_payment(provider_order_id, reason)` | definer, service_role | webhook |
| `adjust_stock(variant_id, delta, reason, order_id, note)` | definer, staff check inside | admin, other functions |
| `transition_order(order_id, to_status, note)` | definer, role + ownership check | admin, customer cancel |
| `release_expired_reservations()` | definer | pg_cron (every 5 min) |
| `generate_order_number()` | sequence-based | `place_order` |
| `write_audit_log(action, entity_type, entity_id, before, after)` | definer | admin actions |
| `merge_guest_cart(guest_cart_id)` | definer | post-login hook |
| `dashboard_kpis(from, to)` | definer, staff check | admin dashboard |

### 17.4 Scheduled jobs (pg_cron / Edge Functions)

| Schedule | Job |
|---|---|
| every 5 min | `release_expired_reservations()` |
| hourly | `refresh materialized view best_sellers_30d` |
| hourly | Activate/deactivate scheduled banners and discounts → call `/api/revalidate` |
| daily 08:00 IST | Low-stock digest email to owner (Edge Function) |
| daily | Abandoned cart reminder (logged-in users, cart idle 24h, opted-in), phase 2 |
| daily | Delete guest carts older than 30 days; clean orphan storage objects |
| daily | Reconcile: Razorpay payments captured but order not `placed` → alert |

---

## 18. Search, Filtering & Sorting

- **v1: Postgres.** Full-text search (`search_vector`, `websearch_to_tsquery`) plus `pg_trgm` similarity for typo tolerance ("addidas" → Adidas). Brand names and synonyms are included in the vector via tags (e.g. "sneaker" ↔ "trainer", "chappal" ↔ "sandal").
- **Autocomplete:** a debounced (250 ms) server action returns the top 6 products + matching brands + categories.
- **Filters:** URL search params → typed parser (Zod) → a single parameterised query against `product_listings`. Facet counts (how many results per brand/size) come from one grouped query.
- **Sorting:** whitelisted sort keys only (never interpolate user input into SQL).
- **Pagination:** keyset/cursor on `(sort_key, id)`.
- **Upgrade path:** if the catalogue grows past ~10k products or needs better relevance, sync to Typesense / Algolia via DB webhook. Not needed at launch.

---

## 19. Caching, Performance & Rendering Strategy

| Page | Rendering | Cache / invalidation |
|---|---|---|
| Landing `/` | Static + ISR | Tags `home`, `banners`, `products`; revalidate on admin content/product change; hourly fallback |
| Category / brand / collection | ISR per path; filters rendered dynamically with streaming | Tags `catalog`, `category:{slug}`, `brand:{slug}` |
| Product page | ISR, `generateStaticParams` for top 200 products, others on demand | Tag `product:{slug}`; **stock & price block** fetched fresh (small dynamic island via Suspense) so it is never stale |
| Search | Dynamic | — |
| Cart / checkout / account / admin | Dynamic, `no-store` | — |

- When the admin saves a product, the action calls `revalidateTag('product:'+slug)`, `revalidateTag('catalog')` and `revalidateTag('home')` if it is featured.
- Scheduled discount start/end: the cron calls `/api/revalidate`, so sale badges appear exactly on time. Checkout re-prices anyway, so a stale badge can never cause a wrong charge.
- Images: `next/image`, `sizes` set correctly, `priority` on hero/LCP image only, blur placeholders (stored `blurDataURL` in `product_images`).
- Fonts: `next/font` (self-hosted, `display: swap`).
- JS budget: storefront route < 150 KB gzipped first load; admin is code-split.
- DB: indexes listed in §9; Supabase connection pooling (Supavisor, transaction mode) for serverless.
- Vercel region matched to the Supabase region (e.g. `bom1` Mumbai with Supabase `ap-south-1`) for low latency.

---

## 20. SEO

- `generateMetadata` per page: title, description, canonical, OpenGraph, Twitter cards. Product OG image = primary image.
- Clean URLs: `/p/nike-air-max-90-black`, `/b/puma`, `/c/men/formal`
- Filter pages: canonical to the unfiltered category, except whitelisted landing combos (e.g. `/b/nike?gender=men` → indexable "Nike shoes for men")
- JSON-LD: `Product` + `Offer` (price, availability, priceCurrency INR), `AggregateRating`, `BreadcrumbList`, `Organization`, `LocalBusiness` (physical store, so the shop can rank on Google Maps)
- `app/sitemap.ts`: dynamic from products, categories, brands, collections, pages (split if > 50k URLs)
- `robots.ts`: disallow `/admin`, `/account`, `/cart`, `/checkout`, `/api`
- Archived products: return 410 or 301 to the category
- Core Web Vitals monitored via Vercel Speed Insights

---

## 21. Emails & Notifications

Built with React Email, sent via Resend from Server Actions or the webhook handler. Every send is logged to `email_log` (to, template, order_id, status).

| Trigger | To | Template |
|---|---|---|
| Order placed / payment confirmed | Customer | Order confirmation with items, total, address |
| New order | Owner (email + optional WhatsApp) | New order alert |
| COD order needs confirmation | Owner | Action needed |
| Order shipped | Customer | Tracking link |
| Order delivered | Customer | Ask for review |
| Order cancelled | Customer | Cancellation + refund info |
| Refund processed | Customer | Refund amount, ETA |
| Return request update | Customer | Approved / rejected / received |
| Back in stock | Subscriber | Product link |
| Low stock digest | Owner | Variants below threshold |
| Staff invite | Staff | Supabase invite link |
| Auth (OTP, magic link) | User | Supabase Auth with custom SMTP (Resend) and branded templates |

Phase 2: WhatsApp order updates via the WhatsApp Business API (Gupshup / Interakt / Meta Cloud API). Very effective in India.

---

## 22. Security

### 22.1 Threat model and controls

| Threat | Control |
|---|---|
| Price tampering (client sends a lower price) | Client never sends prices; all pricing in Postgres `price_cart` / `place_order` |
| Forged payment success | Signature verification (client HMAC + webhook HMAC with timing-safe compare); amount check against `orders.total_paise`; webhook is the only path to `paid` |
| Replay / duplicate webhooks | `webhook_events` unique event ID; idempotent `confirm_payment` |
| Overselling / race conditions | Row locks inside a single transaction; check constraints |
| Privilege escalation (customer → admin) | Role only changeable by admin; RLS `with check` on profiles; role in JWT from a server-side hook; MFA for staff |
| IDOR (viewing others' orders) | RLS `user_id = auth.uid()`; order pages look up by `order_number` **and** owner; guest order lookup needs email + order number + OTP |
| Service role key leak | Server-only module (`import 'server-only'`), never `NEXT_PUBLIC_`, used only in webhook/cron; key rotated if exposed |
| XSS via product descriptions / reviews | Rich text sanitised server-side (DOMPurify/`sanitize-html`, allowlist); React escapes by default; strict CSP |
| CSRF | Server Actions have built-in origin checks; SameSite=Lax cookies; route handlers validate origin |
| Malicious file upload | MIME + magic-byte check, size limit, re-encode to WebP, random UUID filenames, no SVG uploads (XSS vector) |
| Coupon brute force / bot checkout | Upstash rate limits; Cloudflare Turnstile on contact form, guest checkout and review submit |
| Fake COD orders | COD max value, phone validation, admin confirmation step, block list |
| SQL injection | Supabase query builder / parameterised RPC; sort/filter keys whitelisted |
| Open redirect | `next` param validated as a same-origin relative path |
| Data exposure via API | Column-level privileges (cost price), views with `security_invoker`, minimal selects |
| Admin account takeover | MFA (TOTP) required, session timeout, audit log, login rate limit, Supabase leaked-password protection on |
| Dependency vulnerabilities | Dependabot / Renovate, `npm audit` in CI |

### 22.2 HTTP security headers (`next.config` / middleware)

- `Content-Security-Policy` (nonce-based scripts; allow `checkout.razorpay.com`, `api.razorpay.com`, the Supabase host, Vercel analytics)
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `frame-ancestors 'none'` (clickjacking)

### 22.3 Compliance & privacy

- **DPDP Act 2023 (India):** privacy notice, consent for marketing, account deletion request (anonymise orders, keep financial records as legally required), data minimisation
- **PCI-DSS:** card data never touches our servers (Razorpay hosted checkout), so we stay in SAQ-A scope
- **GST invoices:** sequential invoice numbers, GSTIN, HSN, tax split (CGST/SGST or IGST by state)
- Run the Supabase **Security Advisor** and **Performance Advisor** before launch; fix all warnings

---

## 23. Project Structure

```
xtreme-shoes/
├── app/                         # see §8
├── components/
│   ├── ui/                      # shadcn primitives
│   ├── store/                   # ProductCard, Gallery, SizePicker, CartDrawer, Filters...
│   └── admin/                   # DataTable, ProductForm, VariantMatrix, ImageUploader...
├── lib/
│   ├── supabase/
│   │   ├── server.ts            # createServerClient (cookies, user JWT)
│   │   ├── client.ts            # createBrowserClient
│   │   ├── admin.ts             # service role, 'server-only'
│   │   └── middleware.ts        # session refresh helper
│   ├── auth/require-role.ts
│   ├── actions/                 # server actions grouped by domain
│   │   ├── cart.ts  checkout.ts  account.ts  reviews.ts
│   │   └── admin/ products.ts variants.ts images.ts pricing.ts inventory.ts
│   │              discounts.ts coupons.ts orders.ts content.ts settings.ts
│   ├── payments/razorpay.ts     # create order, verify signature, refund
│   ├── email/                   # resend client + templates/
│   ├── validation/              # zod schemas shared client+server
│   ├── money.ts                 # paise helpers, formatINR()
│   ├── rate-limit.ts
│   ├── audit.ts
│   └── seo.ts                   # metadata + JSON-LD builders
├── types/
│   └── database.types.ts        # generated by supabase gen types
├── supabase/
│   ├── config.toml
│   ├── migrations/              # 0001_enums.sql, 0002_catalog.sql ...
│   ├── functions/               # Edge Functions (low-stock-digest, back-in-stock)
│   ├── seed.sql                 # sample brands, categories, sizes, 30 products
│   └── tests/                   # pgTAP RLS + function tests
├── tests/
│   ├── unit/                    # vitest: money, pricing helpers, zod
│   └── e2e/                     # playwright: browse → cart → checkout, admin CRUD
├── middleware.ts
├── next.config.ts
├── tailwind.config.ts
├── .env.example
└── project.md
```

---

## 24. Environment Variables

| Variable | Scope | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | public | |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public | Safe; RLS protects data |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only** | Webhook + cron only |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | public | Test key in Preview, live in Production |
| `RAZORPAY_KEY_SECRET` | server only | |
| `RAZORPAY_WEBHOOK_SECRET` | server only | Different per environment |
| `RESEND_API_KEY` | server only | |
| `EMAIL_FROM` | server | `orders@xtremeshoes.in` (verified domain, SPF/DKIM/DMARC) |
| `OWNER_NOTIFICATION_EMAIL` | server | |
| `UPSTASH_REDIS_REST_URL` / `_TOKEN` | server only | Rate limiting |
| `TURNSTILE_SECRET_KEY` / `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | server / public | |
| `REVALIDATE_SECRET` | server only | `/api/revalidate` |
| `SENTRY_DSN` / `SENTRY_AUTH_TOKEN` | public / build | |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URLs, emails |

Set per environment in Vercel (Development / Preview / Production). **Preview always uses the Razorpay test mode and a separate Supabase project or branch**, never production data.

---

## 25. Dev Workflow, CI/CD & Deployment

### Environments

| Env | Frontend | Database | Payments |
|---|---|---|---|
| Local | `next dev` | `supabase start` (Docker) + `seed.sql` | Razorpay test |
| Preview (per PR) | Vercel Preview URL | Supabase **branching** (or a shared `staging` project) | Razorpay test |
| Production | Vercel Production, custom domain | Supabase prod (Pro plan for daily backups + PITR) | Razorpay live |

### Workflow

1. Feature branch → write migration (`supabase migration new <name>`) → regenerate types → code
2. PR → GitHub Actions: `typecheck`, `lint`, `vitest`, `supabase db lint`, `supabase test db` (pgTAP), Playwright against the Preview URL
3. Vercel creates a Preview deployment automatically; the client reviews on the preview link
4. Merge to `main` → GitHub Action runs `supabase db push` against prod (migrations first) → Vercel production deploy
5. Migrations must be **backwards compatible** (expand → deploy → contract) so the deploy order never breaks prod

### Launch checklist

- [ ] Domain + SSL on Vercel; `www` → apex redirect
- [ ] Supabase: custom SMTP, branded auth emails, redirect URLs whitelisted, leaked-password protection on, Security Advisor clean
- [ ] Razorpay: KYC done, live keys, webhook URL registered with events `payment.captured`, `payment.failed`, `refund.processed`
- [ ] Resend domain verified (SPF, DKIM, DMARC)
- [ ] Admin account with MFA, staff accounts invited
- [ ] Policies pages published (shipping, returns, privacy, terms); required by Razorpay too
- [ ] Real products imported (CSV), images optimised
- [ ] Test orders end to end: online success, online failure, COD, cancel, refund, return
- [ ] Google Search Console + sitemap submitted, Google Business Profile linked
- [ ] Backups verified (restore test)

---

## 26. Testing Strategy

| Level | Tool | What |
|---|---|---|
| Unit | Vitest | Money formatting, Zod schemas, price display helpers, signature verification |
| Database | pgTAP (`supabase test db`) | **RLS matrix** (each role × each table), `place_order` (stock, re-pricing, coupon rules), `confirm_payment` idempotency, `transition_order` invalid transitions, concurrency (two orders for the last pair → one fails) |
| Integration | Vitest + local Supabase | Server actions with real DB; webhook handler with signed fixture payloads |
| E2E | Playwright | Guest: browse → filter → PDP → add to cart → coupon → checkout (Razorpay test mode) → success. Customer: login, order history, cancel, return. Admin: create product with variants + images, change price, create sale, see it on the storefront, fulfil an order |
| Visual / a11y | Playwright + axe | Key pages pass WCAG 2.1 AA checks |
| Load | k6 (pre-launch) | Catalogue pages and checkout under sale-day traffic |

---

## 27. Monitoring, Logging & Backups

- **Sentry:** errors in browser, server actions and webhooks, with user ID and order ID tags (no PII in breadcrumbs)
- **Vercel:** logs, Analytics, Speed Insights; alerts on 5xx spikes
- **Supabase:** query performance (`pg_stat_statements`), Advisors, log explorer
- **Business alerts:** webhook failures, payment-captured-but-order-not-placed (daily reconcile), amount mismatches, sudden spike in failed coupon attempts → email to developer and owner
- **Backups:** Supabase Pro daily backups + Point-in-Time Recovery; weekly `pg_dump` to separate storage; storage bucket backup monthly
- **Uptime:** external monitor (Better Stack / UptimeRobot) on `/`, `/api/health`

---

## 28. Milestones & Phases

### Phase 1 — MVP (≈ 5–6 weeks)

| Week | Deliverable |
|---|---|
| 1 | Repo setup, Supabase schema + RLS + seed, auth (customer + admin with MFA), design system, layout |
| 2 | Admin: brands, categories, colours/sizes, products + variant matrix + image upload, inventory |
| 3 | Storefront: landing page (CMS-driven), listing + filters + search, product page |
| 4 | Cart (guest + user, merge), pricing engine, automatic discounts, coupons |
| 5 | Checkout, Razorpay + webhook, COD, order emails, customer account, admin order management |
| 6 | Admin dashboard KPIs, audit log, settings, SEO, security headers, tests, UAT with client, launch |

### Phase 2 (≈ 3–4 weeks after launch)

- Reviews with photos and moderation
- Returns/exchanges full workflow and refunds UI polish
- Shiprocket integration (rates, AWB, tracking auto-update)
- WhatsApp notifications, COD OTP verification
- Abandoned cart emails, back-in-stock alerts
- Reports module, GST export
- Buy X Get Y offers, bundle offers

### Phase 3

- Physical shop POS / barcode quick-sale screen and stock sync
- Loyalty points / referral codes
- Typesense search, personalised recommendations
- Multi-store / warehouse inventory

---

## 29. Open Questions for the Client

1. **Payments:** Razorpay OK, or do you already have PhonePe / Cashfree / Paytm business? Is COD wanted, with what max order value and fee?
2. **Shipping:** Deliver pan-India or only some cities/pincodes? Flat rate amount and free-shipping threshold? Self-delivery locally plus courier for the rest?
3. **Returns/exchanges:** Window (7 days?), who pays return shipping, exchange-only or refunds too?
4. **Catalogue size:** Roughly how many products and variants at launch? Is there an existing Excel/CSV of stock we can import?
5. **Photos:** Do you have product photos, or do we need a shoot / brand-supplied images? (Brand assets from Nike/Adidas/Puma need permission as an authorised reseller.)
6. **Brands:** Are you an authorised reseller for Nike / Puma / Adidas? This affects how brand logos and names can be used on the site and in ads.
7. **GST:** GSTIN and the invoicing format you need; is your accountant using Tally?
8. **Staff:** How many people need admin access, and should staff be able to change prices?
9. **Physical store:** Should online and shop stock be the same pool? How do you record shop sales today?
10. **Domain & branding:** Domain name, logo files, brand colours, fonts.
11. **Notifications:** Email only, or WhatsApp too (for you and for customers)?
12. **Languages:** English only, or Hindi as well?