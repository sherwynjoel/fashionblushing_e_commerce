# Fashion-Blush Frontend — Phase 2: Public Shop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Prerequisite:** Phase 1 (Foundation) is complete and committed.

**Goal:** Build the browsable storefront — home page, product listing with filters, product detail with variant selection, cart drawer + dedicated cart page, plus the static-ish Kids/About/Contact pages. After Phase 2 a customer can browse, configure, and add products to a persistent cart, but cannot yet check out (Phase 3).

**Architecture:** Server Components fetch product/category/colour data via `serverFetch` helper; Client Components handle variant selection, filters, and cart interactions via Zustand + TanStack Query. URL query params drive product-listing filters so they stay crawlable. The cart drawer (shadcn Sheet) lives in the Header and is opened from anywhere; the dedicated `/cart` page mirrors the same store.

**Tech Stack:** Next.js 15 App Router, React 19 Server + Client Components, Tailwind CSS, shadcn/ui (Sheet, Select, Badge, Button), Zustand cart store, TanStack Query (Client Components), `next/image`

**Phase 2 of 4:** Phase 1 (Foundation) ✓ → **Phase 2 (Public Shop)** → Phase 3 (Auth + Purchase) → Phase 4 (Admin)

---

## File Map

| Action | File |
|--------|------|
| Replace | `frontend/app/page.tsx` (real home, replaces Phase 1 placeholder) |
| Create  | `frontend/app/(shop)/products/page.tsx` |
| Create  | `frontend/app/(shop)/products/[id]/page.tsx` |
| Create  | `frontend/app/(shop)/cart/page.tsx` |
| Create  | `frontend/app/(shop)/kids/page.tsx` |
| Create  | `frontend/app/(shop)/about/page.tsx` |
| Create  | `frontend/app/(shop)/contact/page.tsx` |
| Create  | `frontend/components/shop/ProductCard.tsx` |
| Create  | `frontend/components/shop/ProductGrid.tsx` |
| Create  | `frontend/components/shop/Filters.tsx` |
| Create  | `frontend/components/shop/ProductBrowser.tsx` |
| Create  | `frontend/components/shop/ImageGallery.tsx` |
| Create  | `frontend/components/shop/VariantSelector.tsx` |
| Create  | `frontend/components/shop/StockBadge.tsx` |
| Create  | `frontend/components/shop/AddToCartPanel.tsx` |
| Create  | `frontend/components/cart/CartDrawer.tsx` |
| Create  | `frontend/components/cart/CartItem.tsx` |
| Create  | `frontend/components/cart/CartSummary.tsx` |
| Create  | `frontend/components/contact/ContactForm.tsx` |
| Modify  | `frontend/components/layout/Header.tsx` (open CartDrawer instead of `/cart` link) |
| Test    | `frontend/__tests__/components/ProductCard.test.tsx` |

---

## Task 1: ProductCard + ProductGrid + Home Page

**Files:**
- Create: `frontend/components/shop/ProductCard.tsx`
- Create: `frontend/components/shop/ProductGrid.tsx`
- Test: `frontend/__tests__/components/ProductCard.test.tsx`
- Replace: `frontend/app/page.tsx`

- [ ] **Step 1: Write failing test for ProductCard**

Create `frontend/__tests__/components/ProductCard.test.tsx`:

```tsx
import { render, screen } from '@testing-library/react'
import { ProductCard } from '@/components/shop/ProductCard'
import type { Product } from '@/lib/types'

const mockProduct: Product = {
  id: 1,
  name: 'Shimmer Leggings',
  description: 'Sparkly stretch leggings',
  price: 599,
  imageUrl: '/uploads/leggings.jpg',
  limitedEdition: false,
  category: { id: 1, name: 'Shimmer Leggings' },
  productImages: [],
  variants: [
    {
      id: 10,
      color: { id: 1, name: 'Rose Gold', hexCode: '#FFD6BA' },
      size: 'M',
      stockQuantity: 5,
    },
    {
      id: 11,
      color: { id: 2, name: 'Black', hexCode: '#000000' },
      size: 'L',
      stockQuantity: 3,
    },
  ],
}

describe('ProductCard', () => {
  test('renders name, price and category badge', () => {
    render(<ProductCard product={mockProduct} />)
    expect(screen.getByText('Shimmer Leggings')).toBeInTheDocument()
    expect(screen.getByText('₹599')).toBeInTheDocument()
    expect(screen.getByText(/Shimmer Leggings/)).toBeInTheDocument()
  })

  test('renders one swatch per unique colour in variants', () => {
    render(<ProductCard product={mockProduct} />)
    const swatches = screen.getAllByLabelText(/colour/i)
    expect(swatches).toHaveLength(2)
  })

  test('links to product detail page', () => {
    render(<ProductCard product={mockProduct} />)
    const link = screen.getByRole('link', { name: /view shimmer leggings/i })
    expect(link).toHaveAttribute('href', '/products/1')
  })
})
```

- [ ] **Step 2: Run test — should fail (no component yet)**

```bash
npm test -- ProductCard
```

Expected: FAIL — `Cannot find module '@/components/shop/ProductCard'`.

- [ ] **Step 3: Implement `frontend/components/shop/ProductCard.tsx`**

```tsx
import Image from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { formatPrice } from '@/lib/utils'
import type { Color, Product } from '@/lib/types'
import { API_BASE_URL } from '@/lib/api'

function uniqueColors(product: Product): Color[] {
  const seen = new Map<number, Color>()
  for (const v of product.variants ?? []) {
    if (!seen.has(v.color.id)) seen.set(v.color.id, v.color)
  }
  return Array.from(seen.values())
}

function resolveImage(url: string | null | undefined): string {
  if (!url) return '/placeholder.png'
  if (url.startsWith('http')) return url
  return `${API_BASE_URL}${url}`
}

export function ProductCard({ product }: { product: Product }) {
  const colors = uniqueColors(product)
  const visibleColors = colors.slice(0, 4)
  const extra = colors.length - visibleColors.length

  return (
    <Link
      href={`/products/${product.id}`}
      aria-label={`View ${product.name}`}
      className="group rounded-lg overflow-hidden bg-white border border-brand-peach hover:shadow-lg hover:shadow-brand-peach/40 transition-shadow"
    >
      <div className="relative aspect-[4/5] bg-brand-cream overflow-hidden">
        <Image
          src={resolveImage(product.imageUrl)}
          alt={product.name}
          fill
          sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.limitedEdition && (
          <Badge className="absolute top-2 left-2 bg-brand-apricot text-brand-dark">
            Limited
          </Badge>
        )}
      </div>
      <div className="p-4 space-y-2">
        <Badge variant="secondary" className="bg-brand-peach text-brand-dark text-xs">
          {product.category.name}
        </Badge>
        <h3 className="font-medium text-brand-dark line-clamp-1">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-brand-dark">{formatPrice(product.price)}</span>
          <div className="flex items-center gap-1">
            {visibleColors.map((c) => (
              <span
                key={c.id}
                aria-label={`Colour ${c.name}`}
                title={c.name}
                style={{ backgroundColor: c.hexCode }}
                className="h-4 w-4 rounded-full border border-brand-peach"
              />
            ))}
            {extra > 0 && (
              <span className="text-xs text-brand-dark/70">+{extra}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
```

- [ ] **Step 4: Add a placeholder image**

Create `frontend/public/placeholder.png` — a simple 800×1000 placeholder. (Generate one with ImageMagick, drop in any neutral PNG, or download a placeholder. Keep it under 50 KB.)

```bash
# Quick option using ImageMagick if installed:
convert -size 800x1000 xc:'#FFE8CD' frontend/public/placeholder.png
# Otherwise: create the file manually with any 800x1000 PNG.
```

- [ ] **Step 5: Run ProductCard tests — should pass**

```bash
npm test -- ProductCard
```

Expected: All 3 tests pass.

- [ ] **Step 6: Implement `frontend/components/shop/ProductGrid.tsx`**

```tsx
import { ProductCard } from './ProductCard'
import type { Product } from '@/lib/types'

export function ProductGrid({ products }: { products: Product[] }) {
  if (products.length === 0) {
    return (
      <div className="py-20 text-center text-brand-dark/70">
        No products found. Try clearing filters.
      </div>
    )
  }
  return (
    <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
```

- [ ] **Step 7: Configure `next.config.ts` to allow remote backend images**

Open `frontend/next.config.ts` and replace with:

```ts
import type { NextConfig } from 'next'

const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'
const apiHost = new URL(apiUrl).hostname

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'http', hostname: apiHost, pathname: '/uploads/**' },
      { protocol: 'https', hostname: apiHost, pathname: '/uploads/**' },
      { protocol: 'https', hostname: 'api.fashionblushing.in', pathname: '/uploads/**' },
    ],
  },
}

export default nextConfig
```

- [ ] **Step 8: Replace `frontend/app/page.tsx` with the real home page**

```tsx
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { serverFetch } from '@/lib/api'
import type { Category, Product } from '@/lib/types'

async function safeFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverFetch<T>(path)
  } catch {
    return fallback
  }
}

export default async function HomePage() {
  const [newest, categories] = await Promise.all([
    safeFetch<Product[]>('/api/products/newest/8', []),
    safeFetch<Category[]>('/api/categories', []),
  ])

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-pink/40">
        <div className="container mx-auto px-4 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="font-serif text-5xl text-brand-dark leading-tight">
              Soft, sparkly, every day.
            </h1>
            <p className="mt-4 text-brand-dark/80 max-w-md">
              Curated leggings, jeggings, and shimmer wear from Coimbatore.
              Sized XS to XXL, in every shade you love.
            </p>
            <Link href="/products">
              <Button className="mt-6 bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
                Shop the collection
              </Button>
            </Link>
          </div>
          <div className="relative aspect-square rounded-lg overflow-hidden bg-brand-peach">
            <Image
              src="/hero.png"
              alt=""
              fill
              priority
              sizes="(min-width:768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="font-serif text-3xl text-brand-dark mb-8">Browse by category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.slice(0, 8).map((cat) => (
            <Link
              key={cat.id}
              href={`/products?category=${encodeURIComponent(cat.name)}`}
              className="bg-brand-peach hover:bg-brand-apricot transition-colors rounded-lg p-6 text-center"
            >
              <span className="text-brand-dark font-medium">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Newest */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-serif text-3xl text-brand-dark">Just in</h2>
          <Link href="/products" className="text-brand-dark hover:underline">
            View all →
          </Link>
        </div>
        <ProductGrid products={newest} />
      </section>
    </div>
  )
}
```

- [ ] **Step 9: Add a hero image placeholder**

Drop a square image at `frontend/public/hero.png` (any tasteful product/lifestyle shot, or reuse the placeholder generation from Step 4 with `1000x1000`). Final asset comes from the client per spec §Open Items.

- [ ] **Step 10: Verify visually**

```bash
npm run dev
```

Visit `http://localhost:3000`. Expect:
- Pink hero with headline + "Shop the collection" CTA + image
- "Browse by category" tile grid (8 categories from the backend)
- "Just in" grid of up to 8 newest products (or empty-state if backend is empty)
- No console errors

If the backend is offline, the page still renders with empty grids (the `safeFetch` swallows errors).

- [ ] **Step 11: Commit**

```bash
git add frontend/components/shop/ProductCard.tsx \
        frontend/components/shop/ProductGrid.tsx \
        frontend/__tests__/components/ProductCard.test.tsx \
        frontend/app/page.tsx \
        frontend/next.config.ts \
        frontend/public/placeholder.png \
        frontend/public/hero.png
git commit -m "feat(frontend): home page with hero, category tiles, newest products grid"
```

---

## Task 2: Filters + ProductBrowser + Product Listing Page

**Files:**
- Create: `frontend/components/shop/Filters.tsx`
- Create: `frontend/components/shop/ProductBrowser.tsx`
- Create: `frontend/app/(shop)/products/page.tsx`

- [ ] **Step 1: Implement `frontend/components/shop/Filters.tsx`**

```tsx
'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { SIZE_OPTIONS } from '@/lib/types'
import type { Category, Color, Size } from '@/lib/types'

interface Props {
  categories: Category[]
  colors: Color[]
}

export function Filters({ categories, colors }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const update = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString())
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
      router.push(`${pathname}?${next.toString()}`, { scroll: false })
    },
    [params, pathname, router]
  )

  const activeCategory = params.get('category')
  const activeSize = params.get('size') as Size | null
  const activeColor = params.get('color')

  return (
    <aside className="space-y-6">
      <div>
        <h3 className="font-medium text-brand-dark mb-3">Category</h3>
        <ul className="space-y-1 text-sm">
          <li>
            <button
              onClick={() => update('category', null)}
              className={cn(
                'block py-1 hover:underline',
                !activeCategory && 'font-semibold underline'
              )}
            >
              All
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => update('category', c.name)}
                className={cn(
                  'block py-1 hover:underline',
                  activeCategory === c.name && 'font-semibold underline'
                )}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-medium text-brand-dark mb-3">Size</h3>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => update('size', activeSize === s ? null : s)}
              className={cn(
                'px-3 py-1 rounded-full border text-sm border-brand-peach',
                activeSize === s
                  ? 'bg-brand-pink text-brand-dark'
                  : 'bg-white text-brand-dark hover:bg-brand-peach'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-medium text-brand-dark mb-3">Colour</h3>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c.id}
              aria-label={c.name}
              title={c.name}
              onClick={() => update('color', activeColor === c.name ? null : c.name)}
              className={cn(
                'h-7 w-7 rounded-full border-2',
                activeColor === c.name ? 'border-brand-dark' : 'border-brand-peach'
              )}
              style={{ backgroundColor: c.hexCode }}
            />
          ))}
        </div>
      </div>

      <Button
        variant="outline"
        onClick={() => router.push(pathname, { scroll: false })}
        className="w-full"
      >
        Clear filters
      </Button>
    </aside>
  )
}
```

- [ ] **Step 2: Implement `frontend/components/shop/ProductBrowser.tsx`**

```tsx
'use client'

import { useSearchParams } from 'next/navigation'
import { useMemo } from 'react'
import { Filters } from './Filters'
import { ProductGrid } from './ProductGrid'
import type { Category, Color, Product } from '@/lib/types'

interface Props {
  products: Product[]
  categories: Category[]
  colors: Color[]
}

export function ProductBrowser({ products, categories, colors }: Props) {
  const params = useSearchParams()
  const category = params.get('category')
  const size = params.get('size')
  const color = params.get('color')

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (category && p.category.name !== category) return false
      if (size && !p.variants.some((v) => v.size === size && v.stockQuantity > 0)) {
        return false
      }
      if (color && !p.variants.some((v) => v.color.name === color && v.stockQuantity > 0)) {
        return false
      }
      return true
    })
  }, [products, category, size, color])

  return (
    <div className="grid md:grid-cols-[240px_1fr] gap-8">
      <Filters categories={categories} colors={colors} />
      <div>
        <p className="text-sm text-brand-dark/70 mb-4">
          Showing {filtered.length} of {products.length} products
        </p>
        <ProductGrid products={filtered} />
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create `frontend/app/(shop)/products/page.tsx`**

```tsx
import { Suspense } from 'react'
import { ProductBrowser } from '@/components/shop/ProductBrowser'
import { serverFetch } from '@/lib/api'
import type { Category, Color, Product } from '@/lib/types'

async function safeFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverFetch<T>(path)
  } catch {
    return fallback
  }
}

export const metadata = {
  title: 'Shop — Fashion Blush',
  description: 'Browse leggings, jeggings, shimmer wear and more.',
}

export default async function ProductsPage() {
  const [products, categories, colors] = await Promise.all([
    safeFetch<Product[]>('/api/products', []),
    safeFetch<Category[]>('/api/categories', []),
    safeFetch<Color[]>('/api/colors', []),
  ])

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl text-brand-dark mb-8">Shop</h1>
      <Suspense fallback={<div>Loading filters…</div>}>
        <ProductBrowser products={products} categories={categories} colors={colors} />
      </Suspense>
    </div>
  )
}
```

`Suspense` is required because `ProductBrowser` (Client Component) reads `useSearchParams`, which Next.js requires to be wrapped at build time.

- [ ] **Step 4: Verify visually**

```bash
npm run dev
```

Visit `http://localhost:3000/products`.

- [ ] Sidebar lists categories, size pills (XS–XXL), and colour swatches
- [ ] Clicking a category appends `?category=<name>` to the URL and filters the grid
- [ ] Clicking a size or colour toggles the filter; multiple filters compose
- [ ] "Clear filters" returns to the unfiltered list
- [ ] No console errors

- [ ] **Step 5: Commit**

```bash
git add frontend/components/shop/Filters.tsx \
        frontend/components/shop/ProductBrowser.tsx \
        frontend/app/\(shop\)/products/page.tsx
git commit -m "feat(frontend): products listing page with URL-driven category/size/colour filters"
```

---

## Task 3: Product Detail — ImageGallery + VariantSelector + StockBadge + AddToCartPanel

**Files:**
- Create: `frontend/components/shop/ImageGallery.tsx`
- Create: `frontend/components/shop/VariantSelector.tsx`
- Create: `frontend/components/shop/StockBadge.tsx`
- Create: `frontend/components/shop/AddToCartPanel.tsx`
- Create: `frontend/app/(shop)/products/[id]/page.tsx`

- [ ] **Step 1: Implement `frontend/components/shop/ImageGallery.tsx`**

```tsx
'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { API_BASE_URL } from '@/lib/api'

function resolve(url: string): string {
  if (url.startsWith('http')) return url
  return `${API_BASE_URL}${url}`
}

export function ImageGallery({ images, name }: { images: string[]; name: string }) {
  const list = images.length > 0 ? images : ['/placeholder.png']
  const [active, setActive] = useState(0)

  return (
    <div className="grid grid-cols-[80px_1fr] gap-4">
      <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto">
        {list.map((img, i) => (
          <button
            key={img + i}
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1}`}
            className={cn(
              'relative aspect-square rounded border-2 overflow-hidden',
              i === active ? 'border-brand-dark' : 'border-brand-peach'
            )}
          >
            <Image src={resolve(img)} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
      <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-brand-peach">
        <Image
          src={resolve(list[active])}
          alt={name}
          fill
          sizes="(min-width:768px) 50vw, 100vw"
          className="object-cover"
          priority
        />
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Implement `frontend/components/shop/StockBadge.tsx`**

```tsx
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return <Badge variant="destructive">Out of stock</Badge>
  }
  if (stock <= 5) {
    return (
      <Badge className={cn('bg-brand-apricot text-brand-dark')}>
        Low stock — only {stock} left
      </Badge>
    )
  }
  return <Badge className="bg-brand-pink text-brand-dark">In stock</Badge>
}
```

- [ ] **Step 3: Implement `frontend/components/shop/VariantSelector.tsx`**

```tsx
'use client'

import { cn } from '@/lib/utils'
import { SIZE_OPTIONS } from '@/lib/types'
import type { Color, ProductVariant, Size } from '@/lib/types'

interface Props {
  variants: ProductVariant[]
  selectedColorId: number | null
  selectedSize: Size | null
  onSelectColor: (colorId: number) => void
  onSelectSize: (size: Size) => void
}

export function VariantSelector({
  variants,
  selectedColorId,
  selectedSize,
  onSelectColor,
  onSelectSize,
}: Props) {
  const colorMap = new Map<number, Color>()
  for (const v of variants) if (!colorMap.has(v.color.id)) colorMap.set(v.color.id, v.color)
  const colors = Array.from(colorMap.values())

  const stockFor = (colorId: number, size: Size) =>
    variants.find((v) => v.color.id === colorId && v.size === size)?.stockQuantity ?? 0

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-dark mb-2">
          Colour: <span className="font-normal">{colors.find((c) => c.id === selectedColorId)?.name ?? '—'}</span>
        </p>
        <div className="flex gap-3">
          {colors.map((c) => (
            <button
              key={c.id}
              aria-label={`Select colour ${c.name}`}
              onClick={() => onSelectColor(c.id)}
              className={cn(
                'h-10 w-10 rounded-full border-2 transition',
                selectedColorId === c.id
                  ? 'border-brand-pink ring-2 ring-brand-pink ring-offset-2'
                  : 'border-brand-peach'
              )}
              style={{ backgroundColor: c.hexCode }}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-brand-dark mb-2">
          Size: <span className="font-normal">{selectedSize ?? '—'}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => {
            const stock = selectedColorId !== null ? stockFor(selectedColorId, s) : 0
            const exists = variants.some((v) => v.size === s)
            const disabled = !exists || (selectedColorId !== null && stock === 0)
            return (
              <button
                key={s}
                disabled={disabled}
                aria-label={`Size ${s}${disabled ? ' unavailable' : ''}`}
                onClick={() => onSelectSize(s)}
                className={cn(
                  'h-10 min-w-[3rem] px-3 rounded border text-sm font-medium',
                  disabled && 'line-through text-brand-dark/40 border-brand-peach/50 cursor-not-allowed',
                  !disabled && selectedSize === s && 'bg-brand-pink border-brand-dark text-brand-dark',
                  !disabled && selectedSize !== s && 'bg-white border-brand-peach text-brand-dark hover:bg-brand-peach'
                )}
              >
                {s}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Implement `frontend/components/shop/AddToCartPanel.tsx`**

```tsx
'use client'

import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { VariantSelector } from './VariantSelector'
import { StockBadge } from './StockBadge'
import { API_BASE_URL } from '@/lib/api'
import type { Product, Size } from '@/lib/types'

function imgSrc(url: string | null | undefined) {
  if (!url) return '/placeholder.png'
  return url.startsWith('http') ? url : `${API_BASE_URL}${url}`
}

export function AddToCartPanel({ product }: { product: Product }) {
  const variants = product.variants ?? []
  const initialColorId = variants[0]?.color.id ?? null
  const [colorId, setColorId] = useState<number | null>(initialColorId)
  const [size, setSize] = useState<Size | null>(null)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)

  const addItem = useCartStore((s) => s.addItem)

  const selectedVariant = useMemo(
    () => variants.find((v) => v.color.id === colorId && v.size === size) ?? null,
    [variants, colorId, size]
  )

  const stock = selectedVariant?.stockQuantity ?? 0
  const canAdd = selectedVariant !== null && stock > 0 && qty > 0 && qty <= stock

  function handleAdd() {
    if (!selectedVariant || !canAdd) return
    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      name: product.name,
      image: imgSrc(product.imageUrl),
      size: selectedVariant.size,
      color: selectedVariant.color.name,
      colorHex: selectedVariant.color.hexCode,
      price: product.price,
      qty,
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl text-brand-dark">{product.name}</h1>
      <p className="text-2xl font-semibold text-brand-dark">{formatPrice(product.price)}</p>
      {product.description && (
        <p className="text-brand-dark/80 leading-relaxed">{product.description}</p>
      )}

      <VariantSelector
        variants={variants}
        selectedColorId={colorId}
        selectedSize={size}
        onSelectColor={(id) => {
          setColorId(id)
          setSize(null)
        }}
        onSelectSize={setSize}
      />

      {selectedVariant && <StockBadge stock={stock} />}

      <div className="flex items-center gap-3">
        <label className="text-sm text-brand-dark">Qty</label>
        <div className="flex items-center border border-brand-peach rounded">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="px-3 py-1 hover:bg-brand-peach"
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="px-4 py-1 min-w-[2.5rem] text-center">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(stock || 99, q + 1))}
            className="px-3 py-1 hover:bg-brand-peach"
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
      </div>

      <Button
        size="lg"
        disabled={!canAdd}
        onClick={handleAdd}
        className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90 disabled:opacity-50"
      >
        {!selectedVariant
          ? 'Select size'
          : stock === 0
            ? 'Out of stock'
            : added
              ? 'Added ✓'
              : 'Add to cart'}
      </Button>
    </div>
  )
}
```

- [ ] **Step 5: Create `frontend/app/(shop)/products/[id]/page.tsx`**

```tsx
import { notFound } from 'next/navigation'
import { ImageGallery } from '@/components/shop/ImageGallery'
import { AddToCartPanel } from '@/components/shop/AddToCartPanel'
import { serverFetch } from '@/lib/api'
import type { Product } from '@/lib/types'

async function loadProduct(id: number): Promise<Product | null> {
  try {
    return await serverFetch<Product>(`/api/products/${id}`)
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await loadProduct(Number(id))
  return {
    title: product ? `${product.name} — Fashion Blush` : 'Product — Fashion Blush',
    description: product?.description ?? undefined,
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numId = Number(id)
  if (!Number.isFinite(numId)) notFound()

  const product = await loadProduct(numId)
  if (!product) notFound()

  const images: string[] = product.productImages?.length
    ? product.productImages
        .slice()
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((p) => p.imageUrl)
    : product.imageUrl
      ? [product.imageUrl]
      : []

  return (
    <div className="container mx-auto px-4 py-12 grid md:grid-cols-2 gap-12">
      <ImageGallery images={images} name={product.name} />
      <AddToCartPanel product={product} />
    </div>
  )
}
```

In Next.js 15, `params` in dynamic routes is a Promise — we `await` it.

- [ ] **Step 6: Verify visually**

```bash
npm run dev
```

Visit `http://localhost:3000/products`. Click a product card.

- [ ] Image gallery renders with thumbnail strip + main image
- [ ] Colour swatches highlight on click; size selection resets when colour changes
- [ ] Sizes that don't exist for the chosen colour are disabled with line-through
- [ ] Stock badge updates when a valid colour+size is chosen
- [ ] Qty stepper bounds at 1 and stock count
- [ ] "Add to cart" disabled until size selected; flashes "Added ✓" on click
- [ ] Cart icon badge in header increments

Verify cart persistence: refresh the page — the cart icon badge should remain.

- [ ] **Step 7: Commit**

```bash
git add frontend/components/shop/ImageGallery.tsx \
        frontend/components/shop/StockBadge.tsx \
        frontend/components/shop/VariantSelector.tsx \
        frontend/components/shop/AddToCartPanel.tsx \
        frontend/app/\(shop\)/products/\[id\]/page.tsx
git commit -m "feat(frontend): product detail page with image gallery, variant selector, add to cart"
```

---

## Task 4: CartDrawer + CartItem + CartSummary + /cart Page

**Files:**
- Create: `frontend/components/cart/CartItem.tsx`
- Create: `frontend/components/cart/CartSummary.tsx`
- Create: `frontend/components/cart/CartDrawer.tsx`
- Create: `frontend/app/(shop)/cart/page.tsx`
- Modify: `frontend/components/layout/Header.tsx` (cart icon opens drawer)

- [ ] **Step 1: Implement `frontend/components/cart/CartItem.tsx`**

```tsx
'use client'

import Image from 'next/image'
import { X } from 'lucide-react'
import { useCartStore, type CartItem as CartLine } from '@/store/cart'
import { formatPrice } from '@/lib/utils'

export function CartItem({ item }: { item: CartLine }) {
  const updateQty = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)

  return (
    <div className="flex gap-3 py-4 border-b border-brand-peach last:border-0">
      <div className="relative h-20 w-16 flex-shrink-0 rounded overflow-hidden bg-brand-peach">
        <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-brand-dark line-clamp-1">{item.name}</p>
        <p className="text-xs text-brand-dark/70">
          Size {item.size} • <span style={{ color: item.colorHex }}>●</span> {item.color}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center border border-brand-peach rounded text-sm">
            <button
              onClick={() => updateQty(item.variantId, item.qty - 1)}
              className="px-2 py-1 hover:bg-brand-peach"
              aria-label="Decrease quantity"
            >
              −
            </button>
            <span className="px-3 min-w-[2rem] text-center">{item.qty}</span>
            <button
              onClick={() => updateQty(item.variantId, item.qty + 1)}
              className="px-2 py-1 hover:bg-brand-peach"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <span className="font-medium text-brand-dark">
            {formatPrice(item.price * item.qty)}
          </span>
        </div>
      </div>
      <button
        onClick={() => removeItem(item.variantId)}
        aria-label="Remove from cart"
        className="text-brand-dark/50 hover:text-destructive"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
```

- [ ] **Step 2: Implement `frontend/components/cart/CartSummary.tsx`**

```tsx
'use client'

import { useCartStore, selectCartTotal } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'

export function CartSummary() {
  const subtotal = useCartStore(selectCartTotal)
  const shipping = subtotal > 0 ? 49 : 0
  const total = subtotal + shipping

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className="flex justify-between">
        <span>Shipping</span>
        <span>{subtotal > 0 ? formatPrice(shipping) : '—'}</span>
      </div>
      <Separator className="bg-brand-peach" />
      <div className="flex justify-between font-semibold text-brand-dark text-base">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Implement `frontend/components/cart/CartDrawer.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { useCartStore, selectCartCount } from '@/store/cart'
import { CartItem } from './CartItem'
import { CartSummary } from './CartSummary'

export function CartDrawer() {
  const items = useCartStore((s) => s.items)
  const count = useCartStore(selectCartCount)

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open cart" className="relative">
          <ShoppingBag className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -top-1 -right-1 bg-brand-pink text-brand-dark text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
              {count}
            </span>
          )}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="bg-brand-cream w-full sm:max-w-md flex flex-col">
        <SheetTitle className="font-serif text-xl text-brand-dark">Your bag</SheetTitle>
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-brand-dark/70">
            <ShoppingBag className="h-12 w-12 mb-4 opacity-30" />
            <p>Your bag is empty.</p>
            <Link href="/products" className="mt-4 underline">
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto -mx-6 px-6">
              {items.map((it) => (
                <CartItem key={it.variantId} item={it} />
              ))}
            </div>
            <div className="border-t border-brand-peach pt-4 space-y-4">
              <CartSummary />
              <Link href="/checkout" className="block">
                <Button className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
                  Proceed to checkout
                </Button>
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
```

- [ ] **Step 4: Update `frontend/components/layout/Header.tsx` to use CartDrawer**

Replace the cart `<Link href="/cart">` block (and its surrounding `<ShoppingBag>` icon) with `<CartDrawer />`. The full updated file:

```tsx
'use client'

import Link from 'next/link'
import { User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/auth'
import { Nav } from './Nav'
import { MobileMenu } from './MobileMenu'
import { CartDrawer } from '@/components/cart/CartDrawer'

export function Header() {
  const isAuthenticated = useAuthStore((s) => s.accessToken !== null)

  return (
    <header className="sticky top-0 z-40 bg-brand-cream/95 backdrop-blur border-b border-brand-peach">
      <div className="container mx-auto flex items-center justify-between px-4 h-16">
        <div className="flex items-center gap-4">
          <MobileMenu />
          <Link href="/" className="font-serif text-xl text-brand-dark">
            Fashion Blush
          </Link>
        </div>
        <div className="hidden md:block">
          <Nav />
        </div>
        <div className="flex items-center gap-2">
          <Link href={isAuthenticated ? '/account/profile' : '/login'} aria-label="Account">
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
          </Link>
          <CartDrawer />
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 5: Create `frontend/app/(shop)/cart/page.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { CartItem } from '@/components/cart/CartItem'
import { CartSummary } from '@/components/cart/CartSummary'
import { Button } from '@/components/ui/button'

export default function CartPage() {
  const items = useCartStore((s) => s.items)

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl text-brand-dark mb-8">Your bag</h1>
      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-brand-dark/70 mb-4">Your bag is empty.</p>
          <Link href="/products">
            <Button className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
              Start shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-[1fr_320px] gap-12">
          <div>
            {items.map((it) => (
              <CartItem key={it.variantId} item={it} />
            ))}
          </div>
          <aside className="bg-white rounded-lg border border-brand-peach p-6 h-fit">
            <h2 className="font-serif text-xl text-brand-dark mb-4">Summary</h2>
            <CartSummary />
            <Link href="/checkout" className="block mt-6">
              <Button className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
                Proceed to checkout
              </Button>
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 6: Verify visually**

```bash
npm run dev
```

- [ ] Click the cart icon in the header → drawer slides in from the right
- [ ] Drawer shows current cart contents; quantity steppers update both drawer and badge in real time
- [ ] X button removes line; setting qty to 0 removes line
- [ ] "Proceed to checkout" links to `/checkout` (404 — Phase 3)
- [ ] `/cart` full page shows the same data with summary sidebar
- [ ] Empty-cart state shows in both drawer and `/cart` page
- [ ] Cart persists across full page reloads (localStorage)

- [ ] **Step 7: Commit**

```bash
git add frontend/components/cart/ \
        frontend/components/layout/Header.tsx \
        frontend/app/\(shop\)/cart/page.tsx
git commit -m "feat(frontend): cart drawer, cart page, line item editor, summary with shipping"
```

---

## Task 5: Kids + About + Contact Pages

**Files:**
- Create: `frontend/app/(shop)/kids/page.tsx`
- Create: `frontend/app/(shop)/about/page.tsx`
- Create: `frontend/app/(shop)/contact/page.tsx`
- Create: `frontend/components/contact/ContactForm.tsx`

- [ ] **Step 1: Create `frontend/app/(shop)/kids/page.tsx`**

```tsx
import { ProductGrid } from '@/components/shop/ProductGrid'
import { serverFetch } from '@/lib/api'
import type { Product } from '@/lib/types'

async function safeFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverFetch<T>(path)
  } catch {
    return fallback
  }
}

export const metadata = {
  title: 'Kids Wear — Fashion Blush',
  description: 'Soft, comfortable kids wear from Fashion Blush.',
}

export default async function KidsPage() {
  const all = await safeFetch<Product[]>('/api/products', [])
  const kids = all.filter((p) => p.category.name === 'Kids Wear')

  return (
    <div>
      <section className="bg-brand-pink/40">
        <div className="container mx-auto px-4 py-16">
          <h1 className="font-serif text-4xl text-brand-dark">Kids Wear</h1>
          <p className="mt-3 text-brand-dark/80 max-w-xl">
            Soft, easy-care basics designed for play. Sized for ages 2–12.
          </p>
        </div>
      </section>
      <section className="container mx-auto px-4 py-12">
        <ProductGrid products={kids} />
      </section>
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/app/(shop)/about/page.tsx`**

```tsx
export const metadata = {
  title: 'About — Fashion Blush',
  description: 'The story behind Fashion Blush, Coimbatore.',
}

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-16 max-w-3xl">
      <h1 className="font-serif text-4xl text-brand-dark mb-8">Our story</h1>
      <div className="space-y-6 text-brand-dark/90 leading-relaxed">
        <p>
          Fashion Blush was started in Palapatti, Coimbatore, with one goal: to make
          comfortable, well-fitting everyday wear that doesn't compromise on style.
          We focus on leggings, jeggings, shimmer wear, and kids' staples — pieces
          you reach for again and again.
        </p>
        <p>
          Every piece is sourced and finished in Tamil Nadu, with sizing from XS through
          XXL because we believe great fit is non-negotiable.
        </p>
        <p>
          Want to chat? <a href="/contact" className="underline">Get in touch</a> — we'd love
          to hear from you.
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Implement `frontend/components/contact/ContactForm.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useSubmitInquiry } from '@/lib/queries'

export function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const submit = useSubmitInquiry()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    await submit.mutateAsync({ name, email, message })
    setDone(true)
    setName('')
    setEmail('')
    setMessage('')
  }

  if (done) {
    return (
      <div className="bg-brand-pink/40 border border-brand-pink rounded p-6 text-brand-dark">
        Thanks! We'll get back to you soon.
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        />
      </div>
      {submit.isError && (
        <p className="text-destructive text-sm">Could not send. Please try again.</p>
      )}
      <Button
        type="submit"
        disabled={submit.isPending}
        className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90"
      >
        {submit.isPending ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
```

- [ ] **Step 4: Create `frontend/app/(shop)/contact/page.tsx`**

```tsx
import { ContactForm } from '@/components/contact/ContactForm'

export const metadata = {
  title: 'Contact — Fashion Blush',
  description: 'Get in touch with Fashion Blush.',
}

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-16 grid md:grid-cols-2 gap-12 max-w-5xl">
      <div>
        <h1 className="font-serif text-4xl text-brand-dark mb-6">Get in touch</h1>
        <p className="text-brand-dark/80 mb-8">
          Questions about sizing, availability, or shipping? Drop us a note.
        </p>
        <div className="text-brand-dark/90 space-y-2 text-sm">
          <p><strong>Address:</strong> Palapatti, Coimbatore, Tamil Nadu 641305</p>
          <p><strong>Email:</strong> djclothings622@gmail.com</p>
        </div>
      </div>
      <ContactForm />
    </div>
  )
}
```

- [ ] **Step 5: Verify visually**

```bash
npm run dev
```

- [ ] `/kids` shows pink hero + grid of products in the "Kids Wear" category (or empty grid if none)
- [ ] `/about` shows the story copy
- [ ] `/contact` shows two-column layout: address/email left, form right
- [ ] Submit the form (with backend running) → shows "Thanks!" success state

- [ ] **Step 6: Commit**

```bash
git add frontend/app/\(shop\)/kids/ \
        frontend/app/\(shop\)/about/ \
        frontend/app/\(shop\)/contact/ \
        frontend/components/contact/
git commit -m "feat(frontend): kids landing, about, and contact pages"
```

---

## Phase 2 Acceptance Checklist

After all five tasks are complete, the public storefront is browsable end-to-end:

- [ ] Home page shows hero, 8 category tiles, newest products grid
- [ ] `/products` lists all products with working URL-driven category/size/colour filters
- [ ] `/products/[id]` shows image gallery, variant selector (colour + size), stock badge, qty stepper, add-to-cart
- [ ] Cart drawer opens from header cart icon; persists to localStorage
- [ ] `/cart` page mirrors the drawer with a summary sidebar
- [ ] `/kids`, `/about`, `/contact` all load; contact form submits to `/api/inquiry`
- [ ] All ProductCard tests pass (`npm test`)
- [ ] `npx tsc --noEmit` passes
- [ ] `npm run build` succeeds

---

## Phase 2 → Phase 3 Handoff

Phase 3 (Auth + Purchase) takes the cart to checkout:

- `/login`, `/register`, `/forgot-password` pages wired to auth store
- `/checkout` multi-step: address → payment method → Razorpay popup → backend verify
- `/orders/[id]` post-payment confirmation
- `/account/orders` and `/account/profile` (auth-gated by middleware from Phase 1)

The cart store and "Proceed to checkout" CTAs are already wired — Phase 3 just builds the receiving pages.

---

## Self-Review Notes

**Spec coverage (Phase 2 scope):** §2.6 ProductCard ✓ (image, name, category badge, price, ≤4 swatches + N more, hover lift) — §2.6 ProductDetail ✓ (gallery + thumbnails, colour ring, size pills with line-through for OOS, stock badge, disabled add-to-cart) — §2.6 CartDrawer ✓ (Sheet from right, line items with stepper + remove, footer subtotal + checkout CTA) — §2.6 Header ✓ (already from Phase 1; Task 4 now wires CartDrawer) — §2.7 page rendering matrix (Home/listing/detail Server, Cart Client) ✓ — §2.3 file paths ✓.

**Type consistency:** `ProductVariant.size` is `Size` enum throughout; `selectedSize: Size | null` in VariantSelector matches. `CartItem` shape from cart store is reused without re-declaration. `selectCartCount` is the same selector exported from `store/cart.ts` in Phase 1.

**Placeholder scan:** No "TBD" / "implement later" left. Hero image and product placeholder are concrete files; client provides final assets per spec §Open Items.
