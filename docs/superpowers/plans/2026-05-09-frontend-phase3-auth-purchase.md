# Fashion-Blush Frontend — Phase 3: Auth + Purchase Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Prerequisite:** Phases 1 (Foundation) and 2 (Public Shop) are complete and committed.

**Goal:** Take a customer from browsing to a confirmed paid order — login/register/forgot-password pages, multi-step checkout (address → payment → Razorpay), order confirmation page, and the customer's auth-gated account area (orders + profile).

**Architecture:** Auth flows submit to `/api/auth/*` via TanStack Query mutations and on success call `useAuthStore.setAuth(user, accessToken)` (which also writes the `x-auth-role` cookie that Phase 1's middleware reads). Checkout is a single client-side page with three steps managed by local state. Razorpay's checkout.js is loaded via `next/script`; the payment handler verifies the signature with the backend, then clears the cart and redirects to `/orders/[id]`. Account pages re-use TanStack Query hooks and run inside the middleware-protected `/account` route group.

**Tech Stack:** Next.js 15 App Router, React 19, TanStack Query v5 mutations, Zustand (cart + auth), Razorpay JS SDK, shadcn/ui Form components, `next/script`

**Phase 3 of 4:** Phase 1 ✓ → Phase 2 ✓ → **Phase 3 (Auth + Purchase)** → Phase 4 (Admin)

---

## File Map

| Action | File |
|--------|------|
| Create | `frontend/app/(auth)/layout.tsx` |
| Create | `frontend/app/(auth)/login/page.tsx` |
| Create | `frontend/app/(auth)/register/page.tsx` |
| Create | `frontend/app/(auth)/forgot-password/page.tsx` |
| Create | `frontend/app/account/layout.tsx` |
| Create | `frontend/app/account/orders/page.tsx` |
| Create | `frontend/app/account/profile/page.tsx` |
| Create | `frontend/app/(shop)/checkout/page.tsx` |
| Create | `frontend/app/(shop)/orders/[id]/page.tsx` |
| Create | `frontend/components/checkout/AddressForm.tsx` |
| Create | `frontend/components/checkout/AddressStep.tsx` |
| Create | `frontend/components/checkout/PaymentStep.tsx` |
| Create | `frontend/components/checkout/OrderSummary.tsx` |
| Create | `frontend/components/account/OrderStatusBadge.tsx` |

---

## Task 1: Auth Pages — Login + Register + Forgot Password

**Files:**
- Create: `frontend/app/(auth)/layout.tsx`
- Create: `frontend/app/(auth)/login/page.tsx`
- Create: `frontend/app/(auth)/register/page.tsx`
- Create: `frontend/app/(auth)/forgot-password/page.tsx`

- [ ] **Step 1: Create `frontend/app/(auth)/layout.tsx`**

```tsx
import Link from 'next/link'
import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <Link href="/" className="block text-center font-serif text-2xl text-brand-dark mb-8">
        Fashion Blush
      </Link>
      <div className="bg-white border border-brand-peach rounded-lg p-8">{children}</div>
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/app/(auth)/login/page.tsx`**

```tsx
'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLogin } from '@/lib/queries'
import { useAuthStore } from '@/store/auth'

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get('next') || '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useLogin()
  const setAuth = useAuthStore((s) => s.setAuth)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await login.mutateAsync({ email, password })
      setAuth(res.user, res.accessToken)
      router.push(next)
    } catch {
      /* error rendered below */
    }
  }

  return (
    <>
      <h1 className="font-serif text-2xl text-brand-dark mb-6 text-center">Welcome back</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {login.isError && (
          <p className="text-destructive text-sm">Invalid email or password.</p>
        )}
        <Button type="submit" disabled={login.isPending} className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <div className="mt-6 text-sm text-center space-y-2">
        <Link href="/forgot-password" className="text-brand-dark hover:underline block">
          Forgot password?
        </Link>
        <span className="text-brand-dark/70">
          New here?{' '}
          <Link href="/register" className="text-brand-dark hover:underline font-medium">
            Create an account
          </Link>
        </span>
      </div>
    </>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading…</div>}>
      <LoginForm />
    </Suspense>
  )
}
```

`Suspense` wrap is required because `useSearchParams()` is used at the page level.

- [ ] **Step 3: Create `frontend/app/(auth)/register/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRegister } from '@/lib/queries'
import { useAuthStore } from '@/store/auth'

export default function RegisterPage() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const register = useRegister()
  const setAuth = useAuthStore((s) => s.setAuth)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await register.mutateAsync({ firstName, lastName, email, password })
      setAuth(res.user, res.accessToken)
      router.push('/')
    } catch {
      /* error rendered below */
    }
  }

  return (
    <>
      <h1 className="font-serif text-2xl text-brand-dark mb-6 text-center">Create your account</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required autoComplete="given-name" />
          </div>
          <div>
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required autoComplete="family-name" />
          </div>
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
          <p className="text-xs text-brand-dark/70 mt-1">At least 8 characters.</p>
        </div>
        {register.isError && (
          <p className="text-destructive text-sm">
            Could not create account. Email may already be registered.
          </p>
        )}
        <Button type="submit" disabled={register.isPending} className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {register.isPending ? 'Creating…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-center text-brand-dark/70">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-dark hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </>
  )
}
```

- [ ] **Step 4: Create `frontend/app/(auth)/forgot-password/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useForgotPassword } from '@/lib/queries'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const forgot = useForgotPassword()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    await forgot.mutateAsync(email)
    setSent(true)
  }

  if (sent) {
    return (
      <>
        <h1 className="font-serif text-2xl text-brand-dark mb-4 text-center">Check your email</h1>
        <p className="text-brand-dark/80 text-center text-sm">
          If an account exists for <strong>{email}</strong>, a reset link is on its way.
        </p>
        <p className="mt-6 text-sm text-center">
          <Link href="/login" className="text-brand-dark hover:underline">
            Back to sign in
          </Link>
        </p>
      </>
    )
  }

  return (
    <>
      <h1 className="font-serif text-2xl text-brand-dark mb-6 text-center">Reset password</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <Button type="submit" disabled={forgot.isPending} className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {forgot.isPending ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-center">
        <Link href="/login" className="text-brand-dark hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  )
}
```

- [ ] **Step 5: Verify visually**

```bash
npm run dev
```

- [ ] `/login` shows the form; submitting valid creds redirects to `/` and the header account icon now links to `/account/profile`
- [ ] `/login?next=/checkout` redirects to `/checkout` after sign-in (verify by visiting `/checkout` while logged out — middleware redirects with `?next=`, then login lands you back)
- [ ] `/register` creates a new account and signs in immediately
- [ ] `/forgot-password` accepts an email and shows the success state
- [ ] After login, `document.cookie` shows `x-auth-role=USER` (or `ADMIN`); after refresh, `/admin` is no longer redirected for an admin

(Backend must be running with seed data; test with the admin user seeded by `DataInitializer`.)

- [ ] **Step 6: Commit**

```bash
git add frontend/app/\(auth\)/
git commit -m "feat(frontend): login, register, forgot-password pages with TanStack Query auth flows"
```

---

## Task 2: Account Pages — Orders + Profile

**Files:**
- Create: `frontend/app/account/layout.tsx`
- Create: `frontend/app/account/orders/page.tsx`
- Create: `frontend/app/account/profile/page.tsx`
- Create: `frontend/components/account/OrderStatusBadge.tsx`

- [ ] **Step 1: Create `frontend/components/account/OrderStatusBadge.tsx`**

```tsx
import { Badge } from '@/components/ui/badge'
import type { OrderStatus } from '@/lib/types'

const STYLES: Record<OrderStatus, string> = {
  PENDING: 'bg-brand-peach text-brand-dark',
  CONFIRMED: 'bg-brand-pink text-brand-dark',
  SHIPPED: 'bg-brand-apricot text-brand-dark',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={STYLES[status]}>{status}</Badge>
}
```

- [ ] **Step 2: Create `frontend/app/account/layout.tsx`**

```tsx
import Link from 'next/link'
import type { ReactNode } from 'react'

const TABS = [
  { href: '/account/profile', label: 'Profile' },
  { href: '/account/orders', label: 'Orders' },
]

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl text-brand-dark mb-8">My account</h1>
      <div className="grid md:grid-cols-[200px_1fr] gap-8">
        <nav className="flex md:flex-col gap-4 border-b md:border-b-0 md:border-r border-brand-peach pb-4 md:pb-0 md:pr-6">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className="text-brand-dark hover:underline">
              {t.label}
            </Link>
          ))}
        </nav>
        <section>{children}</section>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Create `frontend/app/account/profile/page.tsx`**

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyProfile } from '@/lib/queries'
import { accountApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

export default function ProfilePage() {
  const router = useRouter()
  const { data, isLoading } = useMyProfile()
  const logout = useAuthStore((s) => s.logout)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phone, setPhone] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedOnce, setSavedOnce] = useState(false)

  useEffect(() => {
    if (data) {
      setFirstName(data.firstName)
      setLastName(data.lastName)
      setPhone(data.phone ?? '')
    }
  }, [data])

  async function onSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await accountApi.updateProfile({ firstName, lastName, phone })
      setSavedOnce(true)
      setTimeout(() => setSavedOnce(false), 2500)
    } finally {
      setSaving(false)
    }
  }

  async function onLogout() {
    try {
      await (await import('@/lib/api')).authApi.logout()
    } catch {
      /* even if backend fails, clear client state */
    }
    logout()
    router.push('/')
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    )
  }

  return (
    <form onSubmit={onSave} className="space-y-4 max-w-md">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={data?.email ?? ''} disabled />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={saving} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {saving ? 'Saving…' : savedOnce ? 'Saved ✓' : 'Save changes'}
        </Button>
        <Button type="button" variant="outline" onClick={onLogout}>
          Log out
        </Button>
      </div>
    </form>
  )
}
```

- [ ] **Step 4: Create `frontend/app/account/orders/page.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyOrders } from '@/lib/queries'
import { formatPrice } from '@/lib/utils'
import { OrderStatusBadge } from '@/components/account/OrderStatusBadge'

export default function MyOrdersPage() {
  const { data, isLoading } = useMyOrders()

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="py-12 text-center text-brand-dark/70">
        <p className="mb-4">You haven't placed any orders yet.</p>
        <Link href="/products" className="underline text-brand-dark">
          Start shopping
        </Link>
      </div>
    )
  }

  return (
    <ul className="space-y-3">
      {data.map((order) => (
        <li key={order.id}>
          <Link
            href={`/orders/${order.id}`}
            className="block bg-white border border-brand-peach rounded-lg p-4 hover:shadow transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-brand-dark">Order #{order.id}</span>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="flex items-center justify-between text-sm text-brand-dark/70">
              <span>{new Date(order.createdAt).toLocaleDateString()}</span>
              <span className="font-medium text-brand-dark">{formatPrice(order.totalAmount)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
```

- [ ] **Step 5: Verify visually**

```bash
npm run dev
```

- [ ] Visit `/account/profile` while signed in → form pre-fills from `/api/account/profile`
- [ ] Edit a field, click "Save changes" → "Saved ✓" flash
- [ ] Click "Log out" → backend logout called, auth store cleared, redirected to `/`
- [ ] Visiting `/account/profile` after logout redirects to `/login?next=/account/profile`
- [ ] Visit `/account/orders` while signed in → either lists orders or shows empty state

- [ ] **Step 6: Commit**

```bash
git add frontend/app/account/ frontend/components/account/
git commit -m "feat(frontend): account profile and orders pages with logout"
```

---

## Task 3: Checkout Flow — Address + Payment + Razorpay

**Files:**
- Create: `frontend/components/checkout/AddressForm.tsx`
- Create: `frontend/components/checkout/AddressStep.tsx`
- Create: `frontend/components/checkout/OrderSummary.tsx`
- Create: `frontend/components/checkout/PaymentStep.tsx`
- Create: `frontend/app/(shop)/checkout/page.tsx`

The checkout is auth-gated by Phase 1's middleware via the `/account` matcher — but `/checkout` is **not** under `/account`, so we add a client-side guard inside the page that redirects unauthenticated users to `/login?next=/checkout`.

- [ ] **Step 1: Implement `frontend/components/checkout/AddressForm.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAddAddress } from '@/lib/queries'
import type { Address } from '@/lib/types'

interface Props {
  onCreated: (a: Address) => void
  onCancel?: () => void
}

export function AddressForm({ onCreated, onCancel }: Props) {
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [pincode, setPincode] = useState('')
  const add = useAddAddress()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const created = await add.mutateAsync({
      fullName,
      phone,
      street,
      city,
      state,
      pincode,
      country: 'India',
    })
    onCreated(created)
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 bg-white border border-brand-peach rounded-lg p-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
      </div>
      <div>
        <Label htmlFor="street">Street address</Label>
        <Input id="street" value={street} onChange={(e) => setStreet(e.target.value)} required />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Input id="state" value={state} onChange={(e) => setState(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="pincode">Pincode</Label>
          <Input id="pincode" pattern="[0-9]{6}" value={pincode} onChange={(e) => setPincode(e.target.value)} required />
        </div>
      </div>
      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" disabled={add.isPending} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {add.isPending ? 'Saving…' : 'Save address'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
```

- [ ] **Step 2: Implement `frontend/components/checkout/AddressStep.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useMyAddresses } from '@/lib/queries'
import { AddressForm } from './AddressForm'
import type { Address } from '@/lib/types'

interface Props {
  selected: Address | null
  onSelect: (a: Address) => void
  onContinue: () => void
}

export function AddressStep({ selected, onSelect, onContinue }: Props) {
  const { data, isLoading } = useMyAddresses()
  const [adding, setAdding] = useState(false)

  if (isLoading) return <Skeleton className="h-40 w-full" />

  const addresses = data ?? []

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl text-brand-dark">Shipping address</h2>

      {addresses.length === 0 && !adding && (
        <p className="text-brand-dark/70 text-sm">Add your first address to continue.</p>
      )}

      <ul className="space-y-2">
        {addresses.map((a) => (
          <li key={a.id}>
            <button
              onClick={() => onSelect(a)}
              className={cn(
                'w-full text-left bg-white border rounded-lg p-4',
                selected?.id === a.id ? 'border-brand-dark ring-2 ring-brand-pink' : 'border-brand-peach'
              )}
            >
              <p className="font-medium text-brand-dark">{a.fullName}</p>
              <p className="text-sm text-brand-dark/80">
                {a.street}, {a.city}, {a.state} {a.pincode}
              </p>
              <p className="text-sm text-brand-dark/70">{a.phone}</p>
            </button>
          </li>
        ))}
      </ul>

      {adding ? (
        <AddressForm
          onCreated={(addr) => {
            onSelect(addr)
            setAdding(false)
          }}
          onCancel={() => setAdding(false)}
        />
      ) : (
        <Button variant="outline" onClick={() => setAdding(true)}>
          + Add new address
        </Button>
      )}

      <div className="pt-2">
        <Button
          disabled={!selected}
          onClick={onContinue}
          className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90 disabled:opacity-50"
        >
          Continue to payment
        </Button>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Implement `frontend/components/checkout/OrderSummary.tsx`**

```tsx
'use client'

import Image from 'next/image'
import { useCartStore, selectCartTotal } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'

const SHIPPING = 49

export function OrderSummary() {
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore(selectCartTotal)
  const total = subtotal + (subtotal > 0 ? SHIPPING : 0)

  return (
    <aside className="bg-white border border-brand-peach rounded-lg p-6 h-fit">
      <h2 className="font-serif text-xl text-brand-dark mb-4">Order summary</h2>
      <ul className="space-y-3 mb-4">
        {items.map((it) => (
          <li key={it.variantId} className="flex gap-3 text-sm">
            <div className="relative h-14 w-12 flex-shrink-0 rounded overflow-hidden bg-brand-peach">
              <Image src={it.image} alt={it.name} fill sizes="48px" className="object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-brand-dark line-clamp-1">{it.name}</p>
              <p className="text-xs text-brand-dark/70">
                {it.size} • {it.color} × {it.qty}
              </p>
            </div>
            <span className="font-medium">{formatPrice(it.price * it.qty)}</span>
          </li>
        ))}
      </ul>
      <Separator className="bg-brand-peach my-3" />
      <div className="space-y-1 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(SHIPPING)}</span></div>
        <Separator className="bg-brand-peach my-2" />
        <div className="flex justify-between font-semibold text-brand-dark text-base">
          <span>Total</span><span>{formatPrice(total)}</span>
        </div>
      </div>
    </aside>
  )
}

export const SHIPPING_FEE = SHIPPING
```

- [ ] **Step 4: Implement `frontend/components/checkout/PaymentStep.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Script from 'next/script'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useCartStore, selectCartTotal } from '@/store/cart'
import { useAuthStore } from '@/store/auth'
import { useCreateOrder, useRazorpayCreateOrder, useVerifyPayment } from '@/lib/queries'
import type { Address, PaymentMethod } from '@/lib/types'
import { SHIPPING_FEE } from './OrderSummary'

interface Props {
  shippingAddress: Address
  onBack: () => void
}

export function PaymentStep({ shippingAddress, onBack }: Props) {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore(selectCartTotal)
  const clearCart = useCartStore((s) => s.clearCart)
  const user = useAuthStore((s) => s.user)
  const [method, setMethod] = useState<PaymentMethod>('RAZORPAY')
  const [scriptReady, setScriptReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createOrder = useCreateOrder()
  const createRzp = useRazorpayCreateOrder()
  const verify = useVerifyPayment()

  async function placeCodOrder() {
    setBusy(true)
    setError(null)
    try {
      const order = await createOrder.mutateAsync({
        addressId: shippingAddress.id,
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.qty, price: i.price })),
        paymentMethod: 'COD',
      })
      clearCart()
      router.push(`/orders/${order.id}`)
    } catch {
      setError('Could not place order. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function placeRazorpayOrder() {
    if (!scriptReady || typeof window === 'undefined' || !window.Razorpay) {
      setError('Payment library not ready yet. Please retry in a moment.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const order = await createOrder.mutateAsync({
        addressId: shippingAddress.id,
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.qty, price: i.price })),
        paymentMethod: 'RAZORPAY',
      })

      const rzp = await createRzp.mutateAsync({ orderId: order.id })

      const checkout = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        amount: rzp.amount,
        currency: rzp.currency,
        name: 'Fashion Blush',
        description: `Order #${order.id}`,
        order_id: rzp.razorpayOrderId,
        prefill: {
          name: user ? `${user.firstName} ${user.lastName}` : shippingAddress.fullName,
          email: user?.email,
          contact: shippingAddress.phone,
        },
        theme: { color: '#FFDCDC' },
        handler: async (response) => {
          try {
            await verify.mutateAsync({
              orderId: order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })
            clearCart()
            router.push(`/orders/${order.id}`)
          } catch {
            setError('Payment verification failed. Please contact support.')
            setBusy(false)
          }
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      })
      checkout.open()
    } catch {
      setError('Could not start payment. Please try again.')
      setBusy(false)
    }
  }

  const total = subtotal + (subtotal > 0 ? SHIPPING_FEE : 0)

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
        onReady={() => setScriptReady(true)}
        onLoad={() => setScriptReady(true)}
      />
      <div className="space-y-4">
        <h2 className="font-serif text-xl text-brand-dark">Payment</h2>

        <fieldset className="space-y-2">
          <legend className="sr-only">Payment method</legend>
          <Label className="flex items-start gap-3 bg-white border border-brand-peach rounded-lg p-4 cursor-pointer">
            <input
              type="radio"
              checked={method === 'RAZORPAY'}
              onChange={() => setMethod('RAZORPAY')}
              className="mt-1"
            />
            <div>
              <span className="font-medium text-brand-dark">Pay online (Razorpay)</span>
              <p className="text-sm text-brand-dark/70">Cards, UPI, net banking, wallets.</p>
            </div>
          </Label>
          <Label className="flex items-start gap-3 bg-white border border-brand-peach rounded-lg p-4 cursor-pointer">
            <input
              type="radio"
              checked={method === 'COD'}
              onChange={() => setMethod('COD')}
              className="mt-1"
            />
            <div>
              <span className="font-medium text-brand-dark">Cash on delivery</span>
              <p className="text-sm text-brand-dark/70">Pay when your order arrives.</p>
            </div>
          </Label>
        </fieldset>

        {error && <p className="text-destructive text-sm">{error}</p>}

        <div className="flex items-center gap-3 pt-2">
          <Button variant="outline" onClick={onBack} disabled={busy}>
            Back
          </Button>
          <Button
            onClick={method === 'COD' ? placeCodOrder : placeRazorpayOrder}
            disabled={busy || items.length === 0}
            className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90 disabled:opacity-50"
          >
            {busy
              ? 'Processing…'
              : method === 'COD'
                ? `Place order — ${new Intl.NumberFormat('en-IN').format(total)} ₹`
                : `Pay ₹${new Intl.NumberFormat('en-IN').format(total)}`}
          </Button>
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 5: Create `frontend/app/(shop)/checkout/page.tsx`**

```tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { useAuthStore } from '@/store/auth'
import { AddressStep } from '@/components/checkout/AddressStep'
import { PaymentStep } from '@/components/checkout/PaymentStep'
import { OrderSummary } from '@/components/checkout/OrderSummary'
import { Button } from '@/components/ui/button'
import type { Address } from '@/lib/types'

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const isAuthenticated = useAuthStore((s) => s.accessToken !== null)
  const [step, setStep] = useState<'address' | 'payment'>('address')
  const [address, setAddress] = useState<Address | null>(null)

  useEffect(() => {
    if (!isAuthenticated) router.push('/login?next=/checkout')
  }, [isAuthenticated, router])

  if (!isAuthenticated) return null

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-brand-dark mb-4">Your bag is empty</h1>
        <p className="text-brand-dark/70 mb-6">Add a few items before checking out.</p>
        <Link href="/products">
          <Button className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
            Continue shopping
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl text-brand-dark mb-2">Checkout</h1>
      <ol className="flex gap-4 text-sm mb-8 text-brand-dark/70">
        <li className={step === 'address' ? 'font-semibold text-brand-dark' : ''}>1. Address</li>
        <li>›</li>
        <li className={step === 'payment' ? 'font-semibold text-brand-dark' : ''}>2. Payment</li>
      </ol>
      <div className="grid lg:grid-cols-[1fr_360px] gap-12">
        <div>
          {step === 'address' ? (
            <AddressStep
              selected={address}
              onSelect={setAddress}
              onContinue={() => setStep('payment')}
            />
          ) : (
            address && <PaymentStep shippingAddress={address} onBack={() => setStep('address')} />
          )}
        </div>
        <OrderSummary />
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Verify visually (with backend running)**

```bash
npm run dev
```

- [ ] Visit `/checkout` while signed out → redirected to `/login?next=/checkout`
- [ ] After sign-in, land on `/checkout` step 1 (Address)
- [ ] Add a new address → it becomes selected → "Continue to payment" enables
- [ ] Step 2 shows two payment options
- [ ] **COD path:** Click "Place order" → POST `/api/orders` succeeds → cart clears → redirect to `/orders/{id}`
- [ ] **Razorpay path:** Click "Pay" → POST `/api/orders` then `/api/razorpay/create-order` succeed → checkout.js popup opens. (Use Razorpay test card `4111 1111 1111 1111` if test keys configured; otherwise this fails at the backend until client provides credentials per spec §Open Items.)
- [ ] On successful Razorpay payment, `/api/razorpay/verify` is called, cart clears, redirect to `/orders/{id}`

- [ ] **Step 7: Commit**

```bash
git add frontend/components/checkout/ frontend/app/\(shop\)/checkout/
git commit -m "feat(frontend): two-step checkout with address selection, Razorpay, and COD"
```

---

## Task 4: Order Confirmation Page

**Files:**
- Create: `frontend/app/(shop)/orders/[id]/page.tsx`

- [ ] **Step 1: Create `frontend/app/(shop)/orders/[id]/page.tsx`**

```tsx
'use client'

import { use, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { useOrder } from '@/lib/queries'
import { useAuthStore } from '@/store/auth'
import { OrderStatusBadge } from '@/components/account/OrderStatusBadge'
import { formatPrice } from '@/lib/utils'

export default function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const numId = Number(id)
  const router = useRouter()
  const isAuthenticated = useAuthStore((s) => s.accessToken !== null)
  const { data, isLoading, isError } = useOrder(numId)

  useEffect(() => {
    if (!isAuthenticated) router.push(`/login?next=/orders/${id}`)
  }, [isAuthenticated, router, id])

  if (!isAuthenticated) return null

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-3xl space-y-4">
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-2xl text-brand-dark mb-4">Order not found</h1>
        <Link href="/account/orders" className="underline text-brand-dark">
          View your orders
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-10">
        <CheckCircle2 className="h-12 w-12 mx-auto text-green-600 mb-3" />
        <h1 className="font-serif text-3xl text-brand-dark">Thank you for your order</h1>
        <p className="text-brand-dark/70 mt-2">
          Order <strong>#{data.id}</strong> · placed {new Date(data.createdAt).toLocaleString()}
        </p>
        <div className="mt-3 flex items-center justify-center gap-3">
          <OrderStatusBadge status={data.status} />
          <span className="text-brand-dark/70 text-sm">
            Payment: {data.payment?.method ?? '—'} ({data.payment?.status ?? '—'})
          </span>
        </div>
      </div>

      <section className="bg-white border border-brand-peach rounded-lg p-6 mb-6">
        <h2 className="font-serif text-xl text-brand-dark mb-4">Items</h2>
        <ul className="space-y-3">
          {data.items.map((it) => (
            <li key={it.id} className="flex gap-3">
              <div className="relative h-16 w-14 flex-shrink-0 rounded overflow-hidden bg-brand-peach">
                {it.productImage && (
                  <Image src={it.productImage} alt={it.productName} fill sizes="56px" className="object-cover" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium text-brand-dark">{it.productName}</p>
                <p className="text-sm text-brand-dark/70">
                  Size {it.size} • {it.color} × {it.quantity}
                </p>
              </div>
              <span className="font-medium">{formatPrice(it.price * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <Separator className="bg-brand-peach my-4" />
        <div className="flex justify-between font-semibold text-brand-dark">
          <span>Total</span>
          <span>{formatPrice(data.totalAmount)}</span>
        </div>
      </section>

      <section className="bg-white border border-brand-peach rounded-lg p-6 mb-6">
        <h2 className="font-serif text-xl text-brand-dark mb-3">Shipping address</h2>
        <p className="text-brand-dark">{data.shippingAddress.fullName}</p>
        <p className="text-sm text-brand-dark/80">
          {data.shippingAddress.street}<br />
          {data.shippingAddress.city}, {data.shippingAddress.state} {data.shippingAddress.pincode}
        </p>
        <p className="text-sm text-brand-dark/70 mt-1">{data.shippingAddress.phone}</p>
      </section>

      <div className="text-center">
        <Link href="/account/orders" className="underline text-brand-dark">
          View all my orders
        </Link>
      </div>
    </div>
  )
}
```

(Using `use(params)` from React 19 to unwrap the Promise inside a Client Component.)

- [ ] **Step 2: Verify visually**

```bash
npm run dev
```

- [ ] After completing a checkout, you land on `/orders/{id}`
- [ ] Page shows green check, order number, status badge, payment method/status, items list with totals, shipping address
- [ ] "View all my orders" links to `/account/orders` and that page now shows the new order
- [ ] Visiting `/orders/{id}` while signed out redirects to `/login?next=/orders/{id}`

- [ ] **Step 3: Commit**

```bash
git add frontend/app/\(shop\)/orders/
git commit -m "feat(frontend): order confirmation page with status, items, and shipping summary"
```

---

## Phase 3 Acceptance Checklist

After all four tasks complete, a customer can sign up, sign in, and complete a paid (or COD) order end-to-end:

- [ ] `/login`, `/register`, `/forgot-password` work and store auth in memory + cookie
- [ ] Login `next=` param round-trips correctly through middleware redirects
- [ ] `/account/profile` loads, edits, saves; logout clears state and redirects
- [ ] `/account/orders` lists past orders with status badges
- [ ] `/checkout` is redirected when signed out; allows address selection/creation; COD path creates an order without Razorpay; Razorpay path opens the popup, verifies on success, clears cart, redirects to `/orders/{id}`
- [ ] `/orders/{id}` shows the receipt
- [ ] `npm test` still green (no Phase 3 tests added — flows are exercised manually against the backend)
- [ ] `npm run build` succeeds

---

## Phase 3 → Phase 4 Handoff

Phase 4 (Admin) builds the operations panel:

- `/admin` dashboard (quick stats: order count, today's revenue)
- `/admin/products` table with create/edit/delete + image uploads + variant manager
- `/admin/orders` with status updates
- `/admin/categories` and a `/admin/colors` add/remove

The role gate is already in place from Phase 1's middleware (`/admin` requires `x-auth-role=ADMIN`), so non-admin visits redirect cleanly.

---

## Self-Review Notes

**Spec coverage (Phase 3 scope):** §2.5 hooks `useCreateOrder`, `useRazorpayOrder`, `useVerifyPayment`, `useMyOrders`, `useMyProfile` ✓ — §2.7 Cart/Checkout/Order-confirmation/Account = Client ✓ — §2.4 in-memory access token + middleware cookie ✓ — Razorpay flow per §2.1 ✓.

**Type consistency:** `Address` shape used end-to-end (`AddressForm` create payload omits `id`; `addAddress` API returns the full `Address`). `PaymentMethod` literal `'RAZORPAY' | 'COD'` matches backend enum. `OrderStatus` styles in `OrderStatusBadge` cover all five backend values.

**Placeholder scan:** No "TBD" / "implement later". `NEXT_PUBLIC_RAZORPAY_KEY_ID` is intentionally read from env (`TODO_RAZORPAY_KEY_ID` in dev until client supplies credentials per spec §Open Items) — Razorpay popup will fail with a clear error from Razorpay's SDK in that case, which is acceptable pre-launch behaviour.
