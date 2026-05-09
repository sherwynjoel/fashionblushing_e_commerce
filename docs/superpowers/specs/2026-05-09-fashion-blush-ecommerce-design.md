# Fashion-Blush E-Commerce — Design Spec
**Date:** 2026-05-09  
**Client:** Fashion-Blush (djclothings622@gmail.com)  
**Domain:** fashionblushing.in  
**Address:** Palapatti, Coimbatore, Tamil Nadu, India – 641305  
**Stack:** Spring Boot 3.5.6 (Java 21) + Next.js (App Router) + PostgreSQL  

---

## Overview

A full-stack fashion e-commerce site for Fashion-Blush, a clothing retailer selling leggings, jeggings, shimmer wear, kids wear, and related products. The backend is adapted from an existing Spring Boot template (previously used for Studio Miradia); the frontend is built fresh in Next.js.

The project is split into two sequential phases:

- **Phase 1 — Backend:** Rebrand + dress/clothing-specific schema enhancements
- **Phase 2 — Frontend:** Full Next.js storefront + admin panel

---

## Phase 1 — Backend

### 1.1 Rebrand Changes

All references to the previous client (Studio Miradia) must be replaced:

| File | Line(s) | Change |
|------|---------|--------|
| `WebConfig.java` | 15 | CORS origins → `https://fashionblushing.in`, `https://www.fashionblushing.in`, `http://localhost:3000` |
| `EmailService.java` | 15 | Fallback `frontendUrl` → `https://www.fashionblushing.in` |
| `EmailService.java` | 73, 85 | Email signature → "Fashion Blush Team" |
| `DataInitializer.java` | 19–20 | Seed categories → 8 Fashion-Blush categories (see §1.3) |
| `application.properties` | 33 | `spring.mail.username` → `djclothings622@gmail.com` |
| `application.properties` | 39 | `app.frontend.url` → `https://www.fashionblushing.in` |
| `application.properties` | 26–27 | Razorpay keys → `TODO_RAZORPAY_KEY_ID` / `TODO_RAZORPAY_KEY_SECRET` |
| `application.properties` | 3 | DB name → `fashionblush` |
| `pom.xml` | 12–14 | `artifactId` → `fashion-blush`, `name` → `fashion-blush`, `description` → `Fashion-Blush E-Commerce Backend` |

### 1.2 Schema Changes — ProductVariant

The existing `Product` entity has a single `stockQuantity` and a flat `colors` many-to-many. For a clothing store, stock must be tracked per size-colour combination.

#### New: `Size` enum
```
XS | S | M | L | XL | XXL
```
Location: `com.shop.ecommerce.enums.Size`

#### New: `ProductVariant` entity
```
Table: product_variants
├── id              BIGSERIAL PK
├── product_id      BIGINT FK → products(id)
├── color_id        BIGINT FK → colors(id)
├── size            VARCHAR (enum: XS/S/M/L/XL/XXL)
├── stock_quantity  INTEGER NOT NULL DEFAULT 0
└── UNIQUE(product_id, color_id, size)
```
Location: `com.shop.ecommerce.entity.ProductVariant`

#### Modified: `Product` entity
- **Remove** `stockQuantity` field (replaced by per-variant stock)
- **Remove** `colors` many-to-many join table (colors now accessed via variants)
- **Add** `variants` → `@OneToMany(mappedBy="product", cascade=ALL, orphanRemoval=true)`

#### Modified: `OrderItem` entity
- **Add** `size` (VARCHAR) — denormalized from variant at order time
- **Add** `color` (VARCHAR) — denormalized colour name at order time
- **Add** `variantId` (BIGINT, nullable) — soft FK to `product_variants`; nullable so order history survives variant deletion

Storing size+colour as strings on `OrderItem` ensures historical orders remain accurate even if the variant is later removed.

#### Unchanged entities
`Order`, `Payment`, `User`, `Address`, `Inquiry`, `RefreshToken`, `PasswordResetToken`, `Category`, `Color`, `ProductImage` — no changes needed.

### 1.3 Default Categories (DataInitializer)

Replace existing LILA/AURA seeds with:

1. Full Length Leggings
2. Jeggings
3. Kids Wear
4. Palazzo
5. Pyjama Set
6. Shimmer Leggings
7. Shimmer Leggings with Shawl
8. Shimmer Shawl

### 1.4 Dev Mode Profile Split

Split `application.properties` into:
- `application.properties` — common config (server port, JPA, JWT, mail SMTP settings)
- `application-dev.properties` — local DB (`fashionblush` on localhost:5432), `app.frontend.url=http://localhost:3000`, Razorpay TODO placeholders
- `application-prod.properties` — reads DB URL, mail password, Razorpay keys from environment variables

Set `spring.profiles.active=dev` as default for local runs.

---

## Phase 2 — Frontend

### 2.1 Tech Stack

| Concern | Choice |
|---------|--------|
| Framework | Next.js (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS with custom brand theme |
| Components | shadcn/ui (headless, fully branded) |
| Data fetching | TanStack Query v5 |
| Global state | Zustand v4 |
| HTTP client | Axios |
| Payment | Razorpay JS SDK |

### 2.2 Brand Theme

```ts
// tailwind.config.ts
colors: {
  brand: {
    pink:    '#FFDCDC',   // primary accents, CTA buttons
    cream:   '#FFF2EB',   // page background
    peach:   '#FFE8CD',   // section backgrounds, cards
    apricot: '#FFD6BA',   // hover states, badges
    dark:    '#8B4A4A',   // text on brand backgrounds
  }
}
```

### 2.3 Project Structure

```
frontend/
├── app/
│   ├── (shop)/
│   │   ├── page.tsx                  # Home
│   │   ├── products/
│   │   │   ├── page.tsx              # Product listing
│   │   │   └── [id]/page.tsx         # Product detail
│   │   ├── cart/page.tsx
│   │   ├── checkout/page.tsx
│   │   ├── orders/[id]/page.tsx      # Order confirmation
│   │   ├── kids/page.tsx             # Kids wear landing
│   │   ├── about/page.tsx
│   │   └── contact/page.tsx
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── forgot-password/page.tsx
│   ├── account/
│   │   ├── orders/page.tsx
│   │   └── profile/page.tsx
│   ├── admin/
│   │   ├── page.tsx                  # Dashboard
│   │   ├── products/page.tsx
│   │   ├── orders/page.tsx
│   │   └── categories/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── ui/                           # shadcn base components
│   ├── shop/                         # ProductCard, ProductGrid, Filters, ImageGallery
│   ├── cart/                         # CartDrawer, CartItem, CartSummary
│   ├── checkout/                     # AddressForm, PaymentStep, OrderSummary
│   ├── admin/                        # DataTable, ProductForm, VariantManager
│   └── layout/                       # Header, Footer, Nav, MobileMenu
├── lib/
│   ├── api.ts                        # Axios instance + typed API functions
│   └── utils.ts
├── store/
│   ├── cart.ts                       # Zustand cart store
│   └── auth.ts                       # Zustand auth store
└── tailwind.config.ts
```

### 2.4 State Management

#### Cart Store (`store/cart.ts`)
```ts
interface CartItem {
  productId: number
  variantId: number
  name: string
  image: string
  size: string         // XS | S | M | L | XL | XXL
  color: string
  colorHex: string
  price: number
  qty: number
}

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (variantId: number) => void
  updateQty: (variantId: number, qty: number) => void
  clearCart: () => void
  total: number        // computed
}
```
Persisted to `localStorage` via `zustand/middleware/persist`.

#### Auth Store (`store/auth.ts`)
```ts
interface AuthStore {
  user: { id: number; email: string; firstName: string; role: string } | null
  accessToken: string | null
  setAuth: (user, token) => void
  logout: () => void
}
```
Access token in memory only. Refresh token stored in HttpOnly cookie (set by backend).

### 2.5 API Layer (`lib/api.ts`)

Axios base URL: `http://localhost:8080` (dev) / `https://api.fashionblushing.in` (prod) via `NEXT_PUBLIC_API_URL` env var.

**TanStack Query hooks:**
```
useProducts(filters)         GET /api/products?category=&size=&color=
useProduct(id)               GET /api/products/:id
useCategories()              GET /api/categories
useColors()                  GET /api/colors
useCreateOrder()             POST /api/orders
useRazorpayOrder()           POST /api/razorpay/create-order
useVerifyPayment()           POST /api/razorpay/verify
useMyOrders()                GET /api/account/orders
useMyProfile()               GET /api/account/profile
useAdminProducts()           GET /api/admin/products
useAdminOrders()             GET /api/admin/orders
useAdminUpdateOrderStatus()  PATCH /api/admin/orders/:id/status
```

### 2.6 Key Components

**`<ProductCard />`**
- Displays: product image, name, category badge, price, colour swatches (up to 4, +N more)
- On hover: subtle lift shadow using brand-peach
- CTA: "View" button → product detail page

**`<ProductDetail />`**
- Multi-image gallery with thumbnail strip
- Colour selector: circular swatches, active state with brand-pink ring
- Size selector: pill buttons (XS–XXL), greyed + line-through if variant out of stock
- Stock badge: "In Stock" / "Low Stock (≤5)" / "Out of Stock"
- Add to Cart button: disabled when out of stock

**`<CartDrawer />`**
- Slides in from right (shadcn Sheet)
- Items: image, name, size+colour, qty stepper, remove button
- Footer: subtotal + "Proceed to Checkout" CTA

**`<Header />`**
- Logo (left) | Nav: Home, Shop, Kids, About, Contact (centre) | Cart icon with badge + Account icon (right)
- Sticky, background `brand-cream` with subtle bottom border

**`<AdminProductForm />`**
- Fields: name, description, category, price, limitedEdition toggle
- Multi-image uploader: drag-and-drop, preview, reorder
- Variant manager: table of size+colour+stock rows, add/remove rows inline

### 2.7 Page Rendering Strategy

| Page | Strategy | Reason |
|------|----------|--------|
| Home | Server Component | SEO, featured products pre-rendered |
| Product listing | Server Component + client filters | URL-based filters, crawlable |
| Product detail | Server Component + client variant selection | SEO for product names/prices |
| Cart | Client (Zustand) | No API call until checkout |
| Checkout | Client | Multi-step form, payment SDK |
| Order confirmation | Client | Post-payment, auth-gated |
| Account pages | Client | Auth-gated, personal data |
| Admin | Client | Auth + role-gated, no SEO needed |
| Kids landing | Server Component | Filtered listing for Kids Wear |
| About | Server Component | Static content |
| Contact | Server + client form | Static content + form submission |

### 2.8 Route Protection

Next.js `middleware.ts` intercepts:
- `/account/**` — redirect to `/login` if no auth token
- `/admin/**` — redirect to `/login` if no token, or `/` if token exists but role ≠ `ADMIN`

---

## Out of Scope

- Product reviews / ratings
- Wishlist
- Coupon / discount codes
- Multi-currency
- SMS notifications
- Analytics integration

These can be added in future iterations.

---

## Open Items

- `TODO_RAZORPAY_KEY_ID` / `TODO_RAZORPAY_KEY_SECRET` — client to provide Razorpay account credentials
- SMTP app password for `djclothings622@gmail.com` — client to provide Gmail app password
- Production DB credentials — to be configured in environment variables at deployment
- Logo / brand assets — client to provide for header and about page
