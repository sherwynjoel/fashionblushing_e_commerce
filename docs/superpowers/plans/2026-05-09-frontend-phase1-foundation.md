# Fashion-Blush Frontend — Phase 1: Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the foundation for the Fashion-Blush Next.js storefront — Next.js 15 scaffold with Tailwind brand theme, shadcn/ui components, Jest testing, TypeScript types, Zustand stores (cart + auth) with TDD tests, Axios + TanStack Query data layer, root layout with Header/Footer/Nav, and route-protection middleware.

**Architecture:** Next.js App Router project under `frontend/`. Brand colours live in `tailwind.config.ts`. Client state uses two Zustand stores: cart (persisted to localStorage) and auth (in-memory access token + non-httpOnly `x-auth-role` cookie for middleware). Server data flows through TanStack Query v5 (Client Components) or `fetch` (Server Components). Route protection is enforced by `middleware.ts` reading the role cookie. shadcn/ui provides headless primitives styled with the brand palette.

**Tech Stack:** Next.js 15 (App Router) + React 19 + TypeScript, Tailwind CSS, shadcn/ui, TanStack Query v5, Zustand v4 + persist middleware, Axios, Jest + Testing Library

**Phase 1 of 4:** Foundation → Phase 2 (Public Shop) → Phase 3 (Auth + Purchase) → Phase 4 (Admin)

---

## File Map

| Action | File |
|--------|------|
| Create | `frontend/` (Next.js scaffold via create-next-app) |
| Modify | `frontend/tailwind.config.ts` |
| Modify | `frontend/app/globals.css` |
| Modify | `frontend/app/layout.tsx` |
| Create | `frontend/.env.local` |
| Create | `frontend/.env.example` |
| Create | `frontend/jest.config.ts` |
| Create | `frontend/jest.setup.ts` |
| Create | `frontend/lib/utils.ts` (replaces shadcn default if needed) |
| Create | `frontend/lib/types.ts` |
| Create | `frontend/lib/api.ts` |
| Create | `frontend/lib/queries.ts` |
| Create | `frontend/store/cart.ts` |
| Create | `frontend/store/auth.ts` |
| Create | `frontend/components/providers.tsx` |
| Create | `frontend/components/layout/Header.tsx` |
| Create | `frontend/components/layout/Footer.tsx` |
| Create | `frontend/components/layout/Nav.tsx` |
| Create | `frontend/components/layout/MobileMenu.tsx` |
| Create | `frontend/middleware.ts` |
| Create | `frontend/__tests__/store/cart.test.ts` |
| Create | `frontend/__tests__/store/auth.test.ts` |
| Create | `frontend/__tests__/lib/utils.test.ts` |

---

## Task 1: Project Scaffold + Brand Theme + shadcn/ui + Jest

**Files:**
- Create: `frontend/` (entire Next.js scaffold)
- Modify: `frontend/tailwind.config.ts`
- Modify: `frontend/app/globals.css`
- Create: `frontend/.env.local`
- Create: `frontend/.env.example`
- Create: `frontend/jest.config.ts`
- Create: `frontend/jest.setup.ts`

- [ ] **Step 1: Scaffold Next.js project**

The `frontend/` directory already exists but is empty. Scaffold into it:

```bash
cd frontend
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*" --use-npm --yes
```

Expected: Project files created (`package.json`, `app/`, `next.config.ts`, `tailwind.config.ts`, etc.). Next.js 15 with React 19 is installed.

- [ ] **Step 2: Verify dev server runs**

```bash
npm run dev
```

Expected: Server starts on `http://localhost:3000`. Visit it — see the default Next.js welcome page. Stop the server (Ctrl-C).

- [ ] **Step 3: Replace `tailwind.config.ts` with brand theme**

Overwrite `frontend/tailwind.config.ts`:

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          pink:    '#FFDCDC',
          cream:   '#FFF2EB',
          peach:   '#FFE8CD',
          apricot: '#FFD6BA',
          dark:    '#8B4A4A',
        },
        // shadcn token mappings
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-playfair)', 'serif'],
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
```

- [ ] **Step 4: Replace `app/globals.css` with brand-styled tokens**

Overwrite `frontend/app/globals.css`:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* Brand-tuned shadcn HSL tokens (cream background, dark-burgundy foreground) */
    --background: 28 100% 96%;        /* brand-cream */
    --foreground: 0 32% 32%;          /* brand-dark */
    --card: 0 0% 100%;
    --card-foreground: 0 32% 32%;
    --popover: 0 0% 100%;
    --popover-foreground: 0 32% 32%;
    --primary: 0 100% 87%;            /* brand-pink */
    --primary-foreground: 0 32% 32%;
    --secondary: 28 100% 90%;         /* brand-peach */
    --secondary-foreground: 0 32% 32%;
    --muted: 28 100% 92%;
    --muted-foreground: 0 20% 45%;
    --accent: 24 100% 86%;            /* brand-apricot */
    --accent-foreground: 0 32% 32%;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;
    --border: 28 60% 88%;
    --input: 28 60% 88%;
    --ring: 0 100% 87%;
    --radius: 0.5rem;
  }
}

@layer base {
  * { @apply border-border; }
  body { @apply bg-background text-foreground; }
}
```

- [ ] **Step 5: Initialise shadcn/ui**

```bash
npx shadcn@latest init -y -d
```

When prompted (or via flags), choose: **TypeScript**, **Default** style, **Neutral** base, **CSS variables: yes**, components dir `@/components`, utils `@/lib/utils`. The `-d` flag accepts defaults.

If shadcn rewrites `tailwind.config.ts` or `globals.css`, **re-apply the brand theme from Steps 3 & 4** — shadcn's defaults must not override our brand tokens.

Expected: `components.json` is created, `lib/utils.ts` (with `cn()` helper) is created.

- [ ] **Step 6: Install initial shadcn components**

```bash
npx shadcn@latest add button input label badge card sheet dialog table form select textarea separator skeleton dropdown-menu
```

Expected: Components appear under `components/ui/`.

- [ ] **Step 7: Install runtime dependencies (state, data, http)**

```bash
npm install zustand @tanstack/react-query @tanstack/react-query-devtools axios
```

- [ ] **Step 8: Install Jest + Testing Library**

```bash
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event @types/jest
```

- [ ] **Step 9: Create `frontend/jest.config.ts`**

```ts
import type { Config } from 'jest'
import nextJest from 'next/jest.js'

const createJestConfig = nextJest({ dir: './' })

const config: Config = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1',
  },
}

export default createJestConfig(config)
```

- [ ] **Step 10: Create `frontend/jest.setup.ts`**

```ts
import '@testing-library/jest-dom'
```

- [ ] **Step 11: Add test scripts to `package.json`**

In `frontend/package.json`, add to the `scripts` object:

```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 12: Create `frontend/.env.local` and `frontend/.env.example`**

`frontend/.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_RAZORPAY_KEY_ID=TODO_RAZORPAY_KEY_ID
```

`frontend/.env.example`:

```
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_RAZORPAY_KEY_ID=
```

Verify `.env.local` is gitignored (the Next.js scaffold adds it by default to `.gitignore`).

- [ ] **Step 13: Smoke-test that everything compiles**

```bash
npm run build
```

Expected: Build succeeds. (Output may warn about missing pages — that's fine; we'll add them in later tasks.)

- [ ] **Step 14: Run Jest with no tests yet**

```bash
npm test
```

Expected: `No tests found` — Jest is wired up but we haven't written any tests yet. Exits 0 (or 1 with "no tests"; both are acceptable as a wiring check).

- [ ] **Step 15: Commit**

```bash
git add frontend/
git commit -m "feat(frontend): scaffold Next.js project with Tailwind brand theme, shadcn/ui, Jest"
```

---

## Task 2: TypeScript Types + Utility Functions

**Files:**
- Create: `frontend/lib/types.ts`
- Modify: `frontend/lib/utils.ts` (extend with `formatPrice`)
- Test: `frontend/__tests__/lib/utils.test.ts`

- [ ] **Step 1: Write failing test for `formatPrice`**

Create `frontend/__tests__/lib/utils.test.ts`:

```ts
import { formatPrice, cn } from '@/lib/utils'

describe('formatPrice', () => {
  test('formats integer rupees with no decimals', () => {
    expect(formatPrice(499)).toBe('₹499')
  })

  test('formats fractional rupees with two decimals', () => {
    expect(formatPrice(1299.5)).toBe('₹1,299.50')
  })

  test('formats large amounts with thousands separator', () => {
    expect(formatPrice(125000)).toBe('₹1,25,000')
  })

  test('handles zero', () => {
    expect(formatPrice(0)).toBe('₹0')
  })
})

describe('cn', () => {
  test('merges class names', () => {
    expect(cn('px-4', 'py-2')).toBe('px-4 py-2')
  })

  test('skips falsy values', () => {
    expect(cn('base', false && 'hidden', null, undefined, 'visible')).toBe('base visible')
  })
})
```

- [ ] **Step 2: Run tests — `formatPrice` should fail**

```bash
npm test
```

Expected: `formatPrice` tests fail with "is not a function". `cn` tests pass (shadcn already added `cn`).

- [ ] **Step 3: Extend `frontend/lib/utils.ts` with `formatPrice`**

Open the existing `frontend/lib/utils.ts` (created by shadcn) and append:

```ts
export function formatPrice(amount: number): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
  return `₹${formatted}`
}
```

The full file should now look like:

```ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(amount: number): string {
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
  return `₹${formatted}`
}
```

- [ ] **Step 4: Run tests — should pass**

```bash
npm test
```

Expected: All `formatPrice` and `cn` tests pass.

- [ ] **Step 5: Create `frontend/lib/types.ts`**

```ts
// Domain types matching the backend JPA entities (camelCase JSON)

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'
export const SIZE_OPTIONS: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
export type PaymentMethod = 'RAZORPAY' | 'COD'
export type Role = 'USER' | 'ADMIN'

export interface Category {
  id: number
  name: string
}

export interface Color {
  id: number
  name: string
  hexCode: string
}

export interface ProductImage {
  id: number
  imageUrl: string
  displayOrder: number
}

export interface ProductVariant {
  id: number
  color: Color
  size: Size
  stockQuantity: number
}

export interface Product {
  id: number
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  limitedEdition: boolean | null
  category: Category
  productImages: ProductImage[]
  variants: ProductVariant[]
  imageUrls?: string[]
  availableColors?: Color[]
  totalStock?: number
}

export interface Address {
  id: number
  fullName: string
  phone: string
  street: string
  city: string
  state: string
  pincode: string
  country: string
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string | null
  size: string
  color: string
  variantId: number | null
  quantity: number
  price: number
}

export interface Payment {
  id: number
  amount: number
  status: PaymentStatus
  method: PaymentMethod
  razorpayOrderId: string | null
  razorpayPaymentId: string | null
}

export interface Order {
  id: number
  status: OrderStatus
  totalAmount: number
  createdAt: string
  items: OrderItem[]
  shippingAddress: Address
  payment: Payment | null
}

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  phone: string | null
  role: Role
}

// Auth payloads
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface AuthResponse {
  accessToken: string
  user: User
}

// Order payloads
export interface CartLine {
  variantId: number
  quantity: number
  price: number
}

export interface CreateOrderRequest {
  addressId: number
  items: CartLine[]
  paymentMethod: PaymentMethod
  notes?: string
}

export interface RazorpayCreateOrderRequest {
  orderId: number
}

export interface RazorpayCreateOrderResponse {
  razorpayOrderId: string
  amount: number
  currency: string
}

export interface RazorpayVerifyRequest {
  orderId: number
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}

// Variant payloads
export interface ProductVariantRequest {
  colorId: number
  size: Size
  stockQuantity: number
}

// Razorpay JS SDK (loaded via <Script>)
export interface RazorpayCheckoutOptions {
  key: string
  amount: number
  currency: string
  name: string
  description?: string
  order_id: string
  handler: (response: RazorpayPaymentResponse) => void
  prefill?: { name?: string; email?: string; contact?: string }
  theme?: { color?: string }
  modal?: { ondismiss?: () => void }
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayCheckoutOptions) => { open: () => void }
  }
}
```

- [ ] **Step 6: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 7: Commit**

```bash
git add frontend/lib/utils.ts frontend/lib/types.ts frontend/__tests__/lib/utils.test.ts
git commit -m "feat(frontend): add domain types and formatPrice utility with tests"
```

---

## Task 3: Zustand Stores — Cart + Auth (TDD)

**Files:**
- Create: `frontend/store/cart.ts`
- Create: `frontend/store/auth.ts`
- Test: `frontend/__tests__/store/cart.test.ts`
- Test: `frontend/__tests__/store/auth.test.ts`

- [ ] **Step 1: Write failing tests for cart store**

Create `frontend/__tests__/store/cart.test.ts`:

```ts
import { useCartStore, selectCartTotal, selectCartCount } from '@/store/cart'

const sample = {
  productId: 1,
  variantId: 10,
  name: 'Shimmer Leggings',
  image: '/img.jpg',
  size: 'M',
  color: 'Rose Gold',
  colorHex: '#FFD6BA',
  price: 499,
  qty: 1,
}

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  test('addItem adds a new item', () => {
    useCartStore.getState().addItem({ ...sample })
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].variantId).toBe(10)
  })

  test('addItem on existing variantId increments qty (not duplicates)', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().addItem({ ...sample, qty: 2 })
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].qty).toBe(3)
  })

  test('different variantId is treated as a separate line', () => {
    useCartStore.getState().addItem({ ...sample, variantId: 10 })
    useCartStore.getState().addItem({ ...sample, variantId: 11, size: 'L' })
    expect(useCartStore.getState().items).toHaveLength(2)
  })

  test('removeItem removes by variantId', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().removeItem(10)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  test('updateQty sets the quantity', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().updateQty(10, 5)
    expect(useCartStore.getState().items[0].qty).toBe(5)
  })

  test('updateQty with qty <= 0 removes the line', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().updateQty(10, 0)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  test('clearCart empties items', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  test('selectCartTotal sums price × qty', () => {
    useCartStore.getState().addItem({ ...sample, qty: 2 })          // 499 × 2 = 998
    useCartStore.getState().addItem({ ...sample, variantId: 11, price: 700, qty: 1 })  // +700
    expect(selectCartTotal(useCartStore.getState())).toBe(1698)
  })

  test('selectCartCount sums qty across lines', () => {
    useCartStore.getState().addItem({ ...sample, qty: 2 })
    useCartStore.getState().addItem({ ...sample, variantId: 11, qty: 3 })
    expect(selectCartCount(useCartStore.getState())).toBe(5)
  })
})
```

- [ ] **Step 2: Run tests — should fail (no store yet)**

```bash
npm test -- cart.test
```

Expected: FAIL — `Cannot find module '@/store/cart'`.

- [ ] **Step 3: Implement `frontend/store/cart.ts`**

```ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  productId: number
  variantId: number
  name: string
  image: string
  size: string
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
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId ? { ...i, qty: i.qty + item.qty } : i
              ),
            }
          }
          return { items: [...state.items, item] }
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      updateQty: (variantId, qty) =>
        set((state) => {
          if (qty <= 0) {
            return { items: state.items.filter((i) => i.variantId !== variantId) }
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId ? { ...i, qty } : i
            ),
          }
        }),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'fashion-blush-cart' }
  )
)

export const selectCartTotal = (state: CartStore): number =>
  state.items.reduce((sum, i) => sum + i.price * i.qty, 0)

export const selectCartCount = (state: CartStore): number =>
  state.items.reduce((sum, i) => sum + i.qty, 0)
```

- [ ] **Step 4: Run cart tests — should pass**

```bash
npm test -- cart.test
```

Expected: All 9 cart tests pass.

- [ ] **Step 5: Write failing tests for auth store**

Create `frontend/__tests__/store/auth.test.ts`:

```ts
import { useAuthStore } from '@/store/auth'
import type { User } from '@/lib/types'

const adminUser: User = {
  id: 1,
  email: 'admin@fashionblush.in',
  firstName: 'Admin',
  lastName: 'User',
  phone: null,
  role: 'ADMIN',
}

describe('useAuthStore', () => {
  beforeEach(() => {
    useAuthStore.setState({ user: null, accessToken: null })
    document.cookie = 'x-auth-role=; path=/; max-age=0'
  })

  test('setAuth stores user and access token', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    expect(useAuthStore.getState().user).toEqual(adminUser)
    expect(useAuthStore.getState().accessToken).toBe('tok-123')
  })

  test('setAuth writes role to x-auth-role cookie', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    expect(document.cookie).toContain('x-auth-role=ADMIN')
  })

  test('logout clears user, token, and cookie', () => {
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    useAuthStore.getState().logout()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().accessToken).toBeNull()
    expect(document.cookie).not.toContain('x-auth-role=ADMIN')
  })

  test('isAuthenticated reflects token presence', () => {
    expect(useAuthStore.getState().isAuthenticated()).toBe(false)
    useAuthStore.getState().setAuth(adminUser, 'tok-123')
    expect(useAuthStore.getState().isAuthenticated()).toBe(true)
  })
})
```

- [ ] **Step 6: Run auth tests — should fail**

```bash
npm test -- auth.test
```

Expected: FAIL — `Cannot find module '@/store/auth'`.

- [ ] **Step 7: Implement `frontend/store/auth.ts`**

```ts
import { create } from 'zustand'
import type { User } from '@/lib/types'

interface AuthStore {
  user: User | null
  accessToken: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
}

const ROLE_COOKIE = 'x-auth-role'

function setRoleCookie(role: string) {
  if (typeof document === 'undefined') return
  document.cookie = `${ROLE_COOKIE}=${role}; path=/; max-age=86400; SameSite=Lax`
}

function clearRoleCookie() {
  if (typeof document === 'undefined') return
  document.cookie = `${ROLE_COOKIE}=; path=/; max-age=0; SameSite=Lax`
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  accessToken: null,
  setAuth: (user, token) => {
    setRoleCookie(user.role)
    set({ user, accessToken: token })
  },
  logout: () => {
    clearRoleCookie()
    set({ user: null, accessToken: null })
  },
  isAuthenticated: () => get().accessToken !== null,
}))
```

Auth state is intentionally **not** persisted to localStorage — the access token should live only in memory; refresh happens via the HttpOnly refresh-token cookie set by the backend. The `x-auth-role` cookie is non-sensitive (role is not a secret) and exists only so the Edge middleware can gate `/admin` routes.

- [ ] **Step 8: Run auth tests — should pass**

```bash
npm test -- auth.test
```

Expected: All 4 auth tests pass.

- [ ] **Step 9: Run full test suite**

```bash
npm test
```

Expected: All tests across `cart`, `auth`, and `utils` pass.

- [ ] **Step 10: Commit**

```bash
git add frontend/store/ frontend/__tests__/store/
git commit -m "feat(frontend): add cart and auth Zustand stores with TDD tests"
```

---

## Task 4: Axios API Layer + TanStack Query Hooks

**Files:**
- Create: `frontend/lib/api.ts`
- Create: `frontend/lib/queries.ts`

- [ ] **Step 1: Create `frontend/lib/api.ts` (Axios instance + typed API functions)**

```ts
import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/store/auth'
import type {
  Address,
  AuthResponse,
  Category,
  Color,
  CreateOrderRequest,
  LoginRequest,
  Order,
  Product,
  ProductVariant,
  ProductVariantRequest,
  RazorpayCreateOrderRequest,
  RazorpayCreateOrderResponse,
  RazorpayVerifyRequest,
  RegisterRequest,
  User,
} from './types'

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // sends HttpOnly refresh-token cookie
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshing: Promise<string> | null = null

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes('/api/auth/')
    ) {
      original._retry = true
      try {
        if (!refreshing) {
          refreshing = axios
            .post<AuthResponse>(
              `${API_BASE_URL}/api/auth/refresh`,
              {},
              { withCredentials: true }
            )
            .then((r) => {
              useAuthStore.getState().setAuth(r.data.user, r.data.accessToken)
              return r.data.accessToken
            })
            .finally(() => {
              refreshing = null
            })
        }
        const newToken = await refreshing
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      } catch {
        useAuthStore.getState().logout()
        return Promise.reject(error)
      }
    }
    return Promise.reject(error)
  }
)

// Server-side helper (used in Server Components)
export async function serverFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    next: { revalidate: 60 },
    ...init,
  })
  if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${path}`)
  return res.json() as Promise<T>
}

// ---------- Auth ----------
export const authApi = {
  login: (body: LoginRequest) =>
    api.post<AuthResponse>('/api/auth/login', body).then((r) => r.data),
  register: (body: RegisterRequest) =>
    api.post<AuthResponse>('/api/auth/register', body).then((r) => r.data),
  logout: () => api.post<void>('/api/auth/logout').then((r) => r.data),
  forgotPassword: (email: string) =>
    api.post<void>('/api/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (token: string, newPassword: string) =>
    api
      .post<void>('/api/auth/reset-password', { token, newPassword })
      .then((r) => r.data),
}

// ---------- Products ----------
export const productsApi = {
  list: () => api.get<Product[]>('/api/products').then((r) => r.data),
  newest: (limit: number) =>
    api.get<Product[]>(`/api/products/newest/${limit}`).then((r) => r.data),
  get: (id: number) => api.get<Product>(`/api/products/${id}`).then((r) => r.data),
  create: (body: Partial<Product>) =>
    api.post<Product>('/api/products', body).then((r) => r.data),
  update: (id: number, body: Partial<Product>) =>
    api.put<Product>(`/api/products/${id}`, body).then((r) => r.data),
  remove: (id: number) =>
    api.delete<void>(`/api/products/${id}`).then((r) => r.data),
  uploadImages: (id: number, files: File[]) => {
    const fd = new FormData()
    files.forEach((f) => fd.append('files', f))
    return api
      .post<Product>(`/api/products/${id}/images`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
  deleteImage: (id: number, imageUrl: string) =>
    api
      .delete<Product>(`/api/products/${id}/images`, { data: { imageUrl } })
      .then((r) => r.data),
}

// ---------- Variants ----------
export const variantsApi = {
  list: (productId: number) =>
    api
      .get<ProductVariant[]>(`/api/products/${productId}/variants`)
      .then((r) => r.data),
  add: (productId: number, body: ProductVariantRequest) =>
    api
      .post<ProductVariant>(`/api/products/${productId}/variants`, body)
      .then((r) => r.data),
  update: (productId: number, variantId: number, body: ProductVariantRequest) =>
    api
      .put<ProductVariant>(
        `/api/products/${productId}/variants/${variantId}`,
        body
      )
      .then((r) => r.data),
  updateStock: (productId: number, variantId: number, stockQuantity: number) =>
    api
      .patch<ProductVariant>(
        `/api/products/${productId}/variants/${variantId}/stock`,
        { stockQuantity }
      )
      .then((r) => r.data),
  remove: (productId: number, variantId: number) =>
    api
      .delete<void>(`/api/products/${productId}/variants/${variantId}`)
      .then((r) => r.data),
}

// ---------- Categories ----------
export const categoriesApi = {
  list: () => api.get<Category[]>('/api/categories').then((r) => r.data),
  create: (name: string) =>
    api.post<Category>('/api/categories', { name }).then((r) => r.data),
  remove: (id: number) =>
    api.delete<void>(`/api/categories/${id}`).then((r) => r.data),
}

// ---------- Colors ----------
export const colorsApi = {
  list: () => api.get<Color[]>('/api/colors').then((r) => r.data),
  create: (name: string, hexCode: string) =>
    api.post<Color>('/api/colors', { name, hexCode }).then((r) => r.data),
  remove: (id: number) =>
    api.delete<void>(`/api/colors/${id}`).then((r) => r.data),
}

// ---------- Account ----------
export const accountApi = {
  profile: () => api.get<User>('/api/account/profile').then((r) => r.data),
  updateProfile: (body: Partial<User>) =>
    api.put<User>('/api/account/profile', body).then((r) => r.data),
  orders: () => api.get<Order[]>('/api/account/orders').then((r) => r.data),
  addresses: () => api.get<Address[]>('/api/account/addresses').then((r) => r.data),
  addAddress: (body: Omit<Address, 'id'>) =>
    api.post<Address>('/api/account/addresses', body).then((r) => r.data),
}

// ---------- Orders ----------
export const ordersApi = {
  create: (body: CreateOrderRequest) =>
    api.post<Order>('/api/orders', body).then((r) => r.data),
  get: (id: number) => api.get<Order>(`/api/orders/${id}`).then((r) => r.data),
}

// ---------- Razorpay ----------
export const razorpayApi = {
  createOrder: (body: RazorpayCreateOrderRequest) =>
    api
      .post<RazorpayCreateOrderResponse>('/api/razorpay/create-order', body)
      .then((r) => r.data),
  verify: (body: RazorpayVerifyRequest) =>
    api.post<Order>('/api/razorpay/verify', body).then((r) => r.data),
}

// ---------- Admin ----------
export const adminApi = {
  products: () => api.get<Product[]>('/api/admin/products').then((r) => r.data),
  orders: () => api.get<Order[]>('/api/admin/orders').then((r) => r.data),
  updateOrderStatus: (id: number, status: string) =>
    api
      .patch<Order>(`/api/admin/orders/${id}/status`, { status })
      .then((r) => r.data),
}

// ---------- Inquiry / Contact ----------
export const inquiryApi = {
  submit: (body: { name: string; email: string; message: string }) =>
    api.post<void>('/api/inquiry', body).then((r) => r.data),
}
```

- [ ] **Step 2: Create `frontend/lib/queries.ts` (TanStack Query hooks)**

```ts
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  accountApi,
  adminApi,
  authApi,
  categoriesApi,
  colorsApi,
  inquiryApi,
  ordersApi,
  productsApi,
  razorpayApi,
  variantsApi,
} from './api'
import type {
  CreateOrderRequest,
  LoginRequest,
  ProductVariantRequest,
  RazorpayCreateOrderRequest,
  RazorpayVerifyRequest,
  RegisterRequest,
} from './types'

export const queryKeys = {
  products: ['products'] as const,
  product: (id: number) => ['products', id] as const,
  newest: (limit: number) => ['products', 'newest', limit] as const,
  variants: (productId: number) => ['products', productId, 'variants'] as const,
  categories: ['categories'] as const,
  colors: ['colors'] as const,
  myProfile: ['account', 'profile'] as const,
  myOrders: ['account', 'orders'] as const,
  myAddresses: ['account', 'addresses'] as const,
  order: (id: number) => ['orders', id] as const,
  adminProducts: ['admin', 'products'] as const,
  adminOrders: ['admin', 'orders'] as const,
}

// Products
export const useProducts = () =>
  useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })

export const useProduct = (id: number) =>
  useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => productsApi.get(id),
    enabled: Number.isFinite(id),
  })

export const useNewestProducts = (limit: number) =>
  useQuery({
    queryKey: queryKeys.newest(limit),
    queryFn: () => productsApi.newest(limit),
  })

export const useCategories = () =>
  useQuery({ queryKey: queryKeys.categories, queryFn: categoriesApi.list })

export const useColors = () =>
  useQuery({ queryKey: queryKeys.colors, queryFn: colorsApi.list })

export const useVariants = (productId: number) =>
  useQuery({
    queryKey: queryKeys.variants(productId),
    queryFn: () => variantsApi.list(productId),
    enabled: Number.isFinite(productId),
  })

// Auth mutations
export const useLogin = () =>
  useMutation({ mutationFn: (body: LoginRequest) => authApi.login(body) })

export const useRegister = () =>
  useMutation({ mutationFn: (body: RegisterRequest) => authApi.register(body) })

export const useForgotPassword = () =>
  useMutation({ mutationFn: (email: string) => authApi.forgotPassword(email) })

// Account
export const useMyProfile = () =>
  useQuery({ queryKey: queryKeys.myProfile, queryFn: accountApi.profile })

export const useMyOrders = () =>
  useQuery({ queryKey: queryKeys.myOrders, queryFn: accountApi.orders })

export const useMyAddresses = () =>
  useQuery({ queryKey: queryKeys.myAddresses, queryFn: accountApi.addresses })

export const useAddAddress = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: accountApi.addAddress,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.myAddresses }),
  })
}

// Orders + Razorpay
export const useCreateOrder = () =>
  useMutation({ mutationFn: (body: CreateOrderRequest) => ordersApi.create(body) })

export const useOrder = (id: number) =>
  useQuery({
    queryKey: queryKeys.order(id),
    queryFn: () => ordersApi.get(id),
    enabled: Number.isFinite(id),
  })

export const useRazorpayCreateOrder = () =>
  useMutation({
    mutationFn: (body: RazorpayCreateOrderRequest) => razorpayApi.createOrder(body),
  })

export const useVerifyPayment = () =>
  useMutation({
    mutationFn: (body: RazorpayVerifyRequest) => razorpayApi.verify(body),
  })

// Admin
export const useAdminProducts = () =>
  useQuery({ queryKey: queryKeys.adminProducts, queryFn: adminApi.products })

export const useAdminOrders = () =>
  useQuery({ queryKey: queryKeys.adminOrders, queryFn: adminApi.orders })

export const useAdminUpdateOrderStatus = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      adminApi.updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.adminOrders }),
  })
}

export const useAddVariant = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      productId,
      body,
    }: {
      productId: number
      body: ProductVariantRequest
    }) => variantsApi.add(productId, body),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.variants(vars.productId) })
      qc.invalidateQueries({ queryKey: queryKeys.product(vars.productId) })
    },
  })
}

export const useRemoveVariant = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: number; variantId: number }) =>
      variantsApi.remove(productId, variantId),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.variants(vars.productId) })
      qc.invalidateQueries({ queryKey: queryKeys.product(vars.productId) })
    },
  })
}

export const useUpdateVariantStock = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      productId,
      variantId,
      stockQuantity,
    }: {
      productId: number
      variantId: number
      stockQuantity: number
    }) => variantsApi.updateStock(productId, variantId, stockQuantity),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.variants(vars.productId) })
    },
  })
}

// Inquiry
export const useSubmitInquiry = () =>
  useMutation({ mutationFn: inquiryApi.submit })
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 4: Run tests (no new tests, just confirming nothing broke)**

```bash
npm test
```

Expected: All existing tests pass.

- [ ] **Step 5: Commit**

```bash
git add frontend/lib/api.ts frontend/lib/queries.ts
git commit -m "feat(frontend): add Axios API layer with refresh interceptor and TanStack Query hooks"
```

---

## Task 5: Providers + Root Layout + Header / Footer / Nav / MobileMenu

**Files:**
- Create: `frontend/components/providers.tsx`
- Modify: `frontend/app/layout.tsx`
- Create: `frontend/components/layout/Footer.tsx`
- Create: `frontend/components/layout/Nav.tsx`
- Create: `frontend/components/layout/MobileMenu.tsx`
- Create: `frontend/components/layout/Header.tsx`

- [ ] **Step 1: Create `frontend/components/providers.tsx`**

```tsx
'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState, type ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
            refetchOnWindowFocus: false,
          },
        },
      })
  )
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' && <ReactQueryDevtools />}
    </QueryClientProvider>
  )
}
```

- [ ] **Step 2: Replace `frontend/app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import { Providers } from '@/components/providers'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const metadata: Metadata = {
  title: 'Fashion Blush — Curated Fashion Wear',
  description:
    'Leggings, jeggings, shimmer wear, kids wear and more. Curated by Fashion Blush, Coimbatore.',
  metadataBase: new URL('https://www.fashionblushing.in'),
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="min-h-screen flex flex-col font-sans">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  )
}
```

- [ ] **Step 3: Create `frontend/components/layout/Nav.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Shop' },
  { href: '/kids', label: 'Kids' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function Nav({ orientation = 'horizontal' }: { orientation?: 'horizontal' | 'vertical' }) {
  const pathname = usePathname()
  return (
    <nav
      className={cn(
        'flex gap-6 text-sm font-medium',
        orientation === 'vertical' && 'flex-col gap-4 text-base'
      )}
    >
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            'text-brand-dark hover:text-brand-dark/70 transition-colors',
            pathname === link.href && 'underline underline-offset-4'
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
```

- [ ] **Step 4: Create `frontend/components/layout/MobileMenu.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Nav } from './Nav'

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="bg-brand-cream">
        <div className="flex justify-between items-center mb-8">
          <span className="font-serif text-xl text-brand-dark">Fashion Blush</span>
          <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <Nav orientation="vertical" />
      </SheetContent>
    </Sheet>
  )
}
```

- [ ] **Step 5: Create `frontend/components/layout/Header.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { ShoppingBag, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore, selectCartCount } from '@/store/cart'
import { useAuthStore } from '@/store/auth'
import { Nav } from './Nav'
import { MobileMenu } from './MobileMenu'

export function Header() {
  const cartCount = useCartStore(selectCartCount)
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
          <Link href="/cart" aria-label="Cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingBag className="h-5 w-5" />
            </Button>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-pink text-brand-dark text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 6: Create `frontend/components/layout/Footer.tsx`**

```tsx
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="bg-brand-peach border-t border-brand-apricot mt-16">
      <div className="container mx-auto px-4 py-10 grid gap-8 md:grid-cols-4">
        <div>
          <h3 className="font-serif text-lg text-brand-dark mb-3">Fashion Blush</h3>
          <p className="text-sm text-brand-dark/80">
            Curated leggings, jeggings, and shimmer wear from Coimbatore.
          </p>
        </div>
        <div>
          <h4 className="font-medium text-brand-dark mb-3">Shop</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/products" className="hover:underline">All Products</Link></li>
            <li><Link href="/kids" className="hover:underline">Kids Wear</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-brand-dark mb-3">Company</h4>
          <ul className="space-y-2 text-sm">
            <li><Link href="/about" className="hover:underline">About</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-medium text-brand-dark mb-3">Get in touch</h4>
          <p className="text-sm text-brand-dark/80">
            Palapatti, Coimbatore<br />
            Tamil Nadu 641305<br />
            djclothings622@gmail.com
          </p>
        </div>
      </div>
      <div className="border-t border-brand-apricot/50 py-4 text-center text-xs text-brand-dark/70">
        © {new Date().getFullYear()} Fashion Blush. All rights reserved.
      </div>
    </footer>
  )
}
```

- [ ] **Step 7: Replace default `app/page.tsx` with a placeholder home**

Open `frontend/app/page.tsx` and replace with:

```tsx
export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="font-serif text-4xl text-brand-dark">Fashion Blush</h1>
      <p className="mt-4 text-brand-dark/80">
        Storefront coming soon — see Phase 2 plan for the home page.
      </p>
    </div>
  )
}
```

(This is a placeholder until Phase 2; Phase 2 Task 1 replaces it with the real home page.)

- [ ] **Step 8: Start dev server and verify visually**

```bash
npm run dev
```

Visit `http://localhost:3000`. Expect:
- Header with "Fashion Blush" wordmark, nav (Home / Shop / Kids / About / Contact), account + cart icons
- Cream background, peach footer
- Mobile menu icon visible at narrow widths
- No console errors

Stop the server.

- [ ] **Step 9: Run tests + typecheck**

```bash
npm test && npx tsc --noEmit
```

Expected: All pass.

- [ ] **Step 10: Commit**

```bash
git add frontend/app/ frontend/components/
git commit -m "feat(frontend): add root layout, Providers, Header, Footer, Nav, MobileMenu"
```

---

## Task 6: Route Protection Middleware

**Files:**
- Create: `frontend/middleware.ts`

- [ ] **Step 1: Create `frontend/middleware.ts`**

```ts
import { NextResponse, type NextRequest } from 'next/server'

const ROLE_COOKIE = 'x-auth-role'

export function middleware(request: NextRequest) {
  const role = request.cookies.get(ROLE_COOKIE)?.value
  const { pathname } = request.nextUrl

  if (pathname.startsWith('/account')) {
    if (!role) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
  }

  if (pathname.startsWith('/admin')) {
    if (!role) {
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return NextResponse.redirect(loginUrl)
    }
    if (role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/account/:path*', '/admin/:path*'],
}
```

The middleware reads `x-auth-role` (set by `useAuthStore.setAuth` in Task 3). The cookie holds the user's role, not a secret — the actual auth still goes through the access token + HttpOnly refresh-token cookie flow on the API side.

- [ ] **Step 2: Verify middleware redirects /admin without auth**

Start the dev server:

```bash
npm run dev
```

Visit `http://localhost:3000/admin` in a fresh incognito window.

Expected: Browser redirects to `http://localhost:3000/login?next=%2Fadmin`. (The `/login` route 404s for now — Phase 3 adds it. The redirect itself is what's being verified.)

Visit `http://localhost:3000/account/orders`.

Expected: Redirects to `/login?next=%2Faccount%2Forders`.

Visit `http://localhost:3000/` and `http://localhost:3000/products` — these are public, no redirect.

Stop the server.

- [ ] **Step 3: Final type-check + tests**

```bash
npx tsc --noEmit && npm test
```

Expected: Both pass.

- [ ] **Step 4: Commit**

```bash
git add frontend/middleware.ts
git commit -m "feat(frontend): add middleware to gate /account and /admin via x-auth-role cookie"
```

---

## Phase 1 Acceptance Checklist

After all six tasks are complete, the foundation is shippable:

- [ ] `frontend/` exists with Next.js 15 + Tailwind + shadcn/ui + Jest installed
- [ ] `npm run dev` serves a styled page at `http://localhost:3000` with brand-cream background and peach footer
- [ ] `npm run build` succeeds
- [ ] `npm test` passes (cart + auth + utils tests)
- [ ] `npx tsc --noEmit` passes
- [ ] Header/Footer/Nav render on every page; mobile menu works
- [ ] Visiting `/admin` or `/account/*` without auth redirects to `/login` (login page itself 404s — wired in Phase 3)
- [ ] Cart store persists items to `localStorage` (verify via DevTools after manually calling `useCartStore.getState().addItem(...)` in the console)

---

## Phase 1 → Phase 2 Handoff

Phase 2 (Public Shop) will build on this foundation:

- Replace placeholder home page with real hero + featured products + category tiles
- Add `/products` listing with filters (category, size, colour, price)
- Add `/products/[id]` detail with image gallery and variant selection
- Add CartDrawer (slide-in from header cart icon) and `/cart` full page
- Add `/kids`, `/about`, `/contact` static-ish pages

After Phase 2, the storefront is browsable end-to-end (without checkout). Phases 3 and 4 add the purchase flow and admin panel.

---

## Self-Review Notes

**Spec coverage (Phase 1 scope):** §2.1 Tech Stack ✓ — §2.2 Brand Theme ✓ — §2.3 Project Structure (foundation files) ✓ — §2.4 State Management ✓ — §2.5 API Layer ✓ — §2.8 Route Protection ✓. Skipped intentionally (deferred to later phases): §2.3 page files, §2.6 Key Components, §2.7 Page Rendering.

**Type consistency:** `CartItem` matches §2.4 exactly. Auth-store user shape matches §2.4. Cookie name `x-auth-role` is consistent between Task 3 (auth store) and Task 6 (middleware).

**Placeholder scan:** No "TBD" / "implement later" / "similar to Task N" left. Razorpay key in `.env.local` is intentionally `TODO_RAZORPAY_KEY_ID` per spec §Open Items — flagged with the same value the backend uses.
