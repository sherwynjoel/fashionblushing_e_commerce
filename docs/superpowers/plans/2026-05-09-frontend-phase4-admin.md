# Fashion-Blush Frontend — Phase 4: Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Prerequisite:** Phases 1 (Foundation), 2 (Public Shop), and 3 (Auth + Purchase) are complete and committed.

**Goal:** Build the admin operations panel — dashboard, product CRUD with image upload + variant manager, order list with status updates, and category/colour management. Role-gating is already enforced by Phase 1's middleware (`/admin` requires `x-auth-role=ADMIN`).

**Architecture:** A nested `app/admin/layout.tsx` provides a left-rail sidebar around all admin pages. Lists are rendered with a single reusable `<DataTable>` built on shadcn's Table primitive. The product editor opens in a shadcn `Dialog` and bundles `<ProductForm>` (basic fields + image upload) and `<VariantManager>` (size + colour + stock table with inline add/remove). Mutations use TanStack Query hooks already defined in `lib/queries.ts`.

**Tech Stack:** Next.js 15 App Router, React 19, TanStack Query v5, shadcn/ui (Table, Dialog, Select, Form), Lucide icons. No new runtime dependencies.

**Phase 4 of 4:** Phase 1 ✓ → Phase 2 ✓ → Phase 3 ✓ → **Phase 4 (Admin)**

---

## File Map

| Action | File |
|--------|------|
| Create | `frontend/app/admin/layout.tsx` |
| Create | `frontend/app/admin/page.tsx` |
| Create | `frontend/app/admin/products/page.tsx` |
| Create | `frontend/app/admin/orders/page.tsx` |
| Create | `frontend/app/admin/categories/page.tsx` |
| Create | `frontend/app/admin/colors/page.tsx` |
| Create | `frontend/components/admin/AdminSidebar.tsx` |
| Create | `frontend/components/admin/DataTable.tsx` |
| Create | `frontend/components/admin/StatCard.tsx` |
| Create | `frontend/components/admin/ProductForm.tsx` |
| Create | `frontend/components/admin/ProductImageUploader.tsx` |
| Create | `frontend/components/admin/VariantManager.tsx` |
| Create | `frontend/components/admin/OrderStatusSelect.tsx` |

---

## Task 1: Admin Layout + Dashboard + DataTable

**Files:**
- Create: `frontend/components/admin/AdminSidebar.tsx`
- Create: `frontend/components/admin/StatCard.tsx`
- Create: `frontend/components/admin/DataTable.tsx`
- Create: `frontend/app/admin/layout.tsx`
- Create: `frontend/app/admin/page.tsx`

- [ ] **Step 1: Create `frontend/components/admin/AdminSidebar.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, ShoppingCart, Tag, Palette } from 'lucide-react'
import { cn } from '@/lib/utils'

const ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/colors', label: 'Colours', icon: Palette },
]

export function AdminSidebar() {
  const pathname = usePathname()
  return (
    <aside className="border-r border-brand-peach bg-white min-h-screen w-56 p-4">
      <Link href="/admin" className="block font-serif text-lg text-brand-dark mb-6">
        Fashion Blush
        <span className="block text-xs text-brand-dark/60">Admin</span>
      </Link>
      <nav className="space-y-1">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded text-sm',
                active
                  ? 'bg-brand-pink text-brand-dark font-medium'
                  : 'text-brand-dark/80 hover:bg-brand-peach'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
```

- [ ] **Step 2: Create `frontend/components/admin/StatCard.tsx`**

```tsx
import type { ReactNode } from 'react'

export function StatCard({
  label,
  value,
  hint,
  icon,
}: {
  label: string
  value: string
  hint?: string
  icon?: ReactNode
}) {
  return (
    <div className="bg-white border border-brand-peach rounded-lg p-5">
      <div className="flex items-center justify-between mb-2 text-sm text-brand-dark/70">
        <span>{label}</span>
        {icon}
      </div>
      <p className="text-2xl font-semibold text-brand-dark">{value}</p>
      {hint && <p className="text-xs text-brand-dark/60 mt-1">{hint}</p>}
    </div>
  )
}
```

- [ ] **Step 3: Create `frontend/components/admin/DataTable.tsx`**

```tsx
'use client'

import { type ReactNode } from 'react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export interface Column<T> {
  header: string
  cell: (row: T) => ReactNode
  className?: string
}

export function DataTable<T>({
  rows,
  columns,
  rowKey,
  empty = 'Nothing here yet.',
}: {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string | number
  empty?: ReactNode
}) {
  if (rows.length === 0) {
    return (
      <div className="bg-white border border-brand-peach rounded-lg p-10 text-center text-brand-dark/70">
        {empty}
      </div>
    )
  }
  return (
    <div className="bg-white border border-brand-peach rounded-lg overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            {columns.map((c, i) => (
              <TableHead key={i} className={c.className}>
                {c.header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={rowKey(row)}>
              {columns.map((c, i) => (
                <TableCell key={i} className={c.className}>
                  {c.cell(row)}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Step 4: Create `frontend/app/admin/layout.tsx`**

```tsx
import type { ReactNode } from 'react'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const metadata = {
  title: 'Admin — Fashion Blush',
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex bg-brand-cream min-h-[calc(100vh-4rem)]">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-x-auto">{children}</main>
    </div>
  )
}
```

- [ ] **Step 5: Create `frontend/app/admin/page.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { ShoppingCart, Package, Coins, Clock } from 'lucide-react'
import { StatCard } from '@/components/admin/StatCard'
import { useAdminOrders, useAdminProducts } from '@/lib/queries'
import { formatPrice } from '@/lib/utils'

function isToday(iso: string): boolean {
  const d = new Date(iso)
  const t = new Date()
  return (
    d.getFullYear() === t.getFullYear() &&
    d.getMonth() === t.getMonth() &&
    d.getDate() === t.getDate()
  )
}

export default function AdminDashboardPage() {
  const orders = useAdminOrders()
  const products = useAdminProducts()

  const totalOrders = orders.data?.length ?? 0
  const pending = orders.data?.filter((o) => o.status === 'PENDING').length ?? 0
  const todayRevenue =
    orders.data
      ?.filter((o) => isToday(o.createdAt) && o.payment?.status === 'COMPLETED')
      .reduce((sum, o) => sum + o.totalAmount, 0) ?? 0
  const totalProducts = products.data?.length ?? 0

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total orders" value={String(totalOrders)} icon={<ShoppingCart className="h-4 w-4" />} />
        <StatCard label="Pending orders" value={String(pending)} icon={<Clock className="h-4 w-4" />} />
        <StatCard label="Revenue today" value={formatPrice(todayRevenue)} icon={<Coins className="h-4 w-4" />} hint="Razorpay paid only" />
        <StatCard label="Products" value={String(totalProducts)} icon={<Package className="h-4 w-4" />} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Link href="/admin/products" className="bg-white border border-brand-peach rounded-lg p-5 hover:shadow">
          <p className="font-medium text-brand-dark">Manage products →</p>
          <p className="text-sm text-brand-dark/70">Add new arrivals, edit details, manage variants.</p>
        </Link>
        <Link href="/admin/orders" className="bg-white border border-brand-peach rounded-lg p-5 hover:shadow">
          <p className="font-medium text-brand-dark">Process orders →</p>
          <p className="text-sm text-brand-dark/70">Update statuses as you ship.</p>
        </Link>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Verify visually (sign in as ADMIN first)**

```bash
npm run dev
```

Sign in with the admin user (seeded by backend `DataInitializer`), then visit `/admin`.

- [ ] Sidebar shows 5 items with the dashboard active
- [ ] Four stat cards render (numbers may be 0 if no data)
- [ ] Quick links route to /admin/products and /admin/orders (404 until later tasks)
- [ ] Visiting `/admin` while signed out redirects to `/login?next=/admin`
- [ ] Visiting `/admin` while signed in as a non-admin user redirects to `/`

- [ ] **Step 7: Commit**

```bash
git add frontend/components/admin/AdminSidebar.tsx \
        frontend/components/admin/StatCard.tsx \
        frontend/components/admin/DataTable.tsx \
        frontend/app/admin/layout.tsx \
        frontend/app/admin/page.tsx
git commit -m "feat(frontend): admin layout with sidebar, dashboard stats, and reusable DataTable"
```

---

## Task 2: Admin Products — DataTable + ProductForm + Image Upload + VariantManager

**Files:**
- Create: `frontend/components/admin/ProductImageUploader.tsx`
- Create: `frontend/components/admin/VariantManager.tsx`
- Create: `frontend/components/admin/ProductForm.tsx`
- Create: `frontend/app/admin/products/page.tsx`

- [ ] **Step 1: Implement `frontend/components/admin/ProductImageUploader.tsx`**

```tsx
'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { X, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { productsApi, API_BASE_URL } from '@/lib/api'
import type { Product } from '@/lib/types'

interface Props {
  product: Product
  onChange: (updated: Product) => void
}

function resolve(url: string) {
  return url.startsWith('http') ? url : `${API_BASE_URL}${url}`
}

export function ProductImageUploader({ product, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const images: string[] =
    product.productImages?.slice().sort((a, b) => a.displayOrder - b.displayOrder).map((p) => p.imageUrl) ??
    (product.imageUrl ? [product.imageUrl] : [])

  async function onUpload(files: FileList | null) {
    if (!files || files.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const updated = await productsApi.uploadImages(product.id, Array.from(files))
      onChange(updated)
    } catch {
      setError('Upload failed. Please try again.')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function onRemove(url: string) {
    setBusy(true)
    setError(null)
    try {
      const updated = await productsApi.deleteImage(product.id, url)
      onChange(updated)
    } catch {
      setError('Could not remove image.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-brand-dark mb-2">Images</label>
      <div className="grid grid-cols-3 gap-3">
        {images.map((url) => (
          <div key={url} className="relative group aspect-square rounded border border-brand-peach overflow-hidden">
            <Image src={resolve(url)} alt="" fill sizes="120px" className="object-cover" />
            <button
              type="button"
              onClick={() => onRemove(url)}
              disabled={busy}
              className="absolute top-1 right-1 bg-white/90 hover:bg-destructive hover:text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Remove image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="aspect-square border-2 border-dashed border-brand-peach rounded flex flex-col items-center justify-center text-brand-dark/70 hover:border-brand-dark hover:text-brand-dark transition-colors"
        >
          <Upload className="h-5 w-5 mb-1" />
          <span className="text-xs">{busy ? 'Uploading…' : 'Add'}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => onUpload(e.target.files)}
      />
      {error && <p className="text-destructive text-sm mt-2">{error}</p>}
    </div>
  )
}
```

- [ ] **Step 2: Implement `frontend/components/admin/VariantManager.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  useAddVariant,
  useColors,
  useRemoveVariant,
  useUpdateVariantStock,
  useVariants,
} from '@/lib/queries'
import { SIZE_OPTIONS, type Size } from '@/lib/types'

export function VariantManager({ productId }: { productId: number }) {
  const variants = useVariants(productId)
  const colors = useColors()
  const addVariant = useAddVariant()
  const removeVariant = useRemoveVariant()
  const updateStock = useUpdateVariantStock()

  const [colorId, setColorId] = useState<number | null>(null)
  const [size, setSize] = useState<Size | ''>('')
  const [stock, setStock] = useState<number>(0)
  const [error, setError] = useState<string | null>(null)

  async function onAdd(e: React.FormEvent) {
    e.preventDefault()
    if (colorId == null || !size) {
      setError('Pick a colour and size.')
      return
    }
    setError(null)
    try {
      await addVariant.mutateAsync({
        productId,
        body: { colorId, size, stockQuantity: stock },
      })
      setColorId(null)
      setSize('')
      setStock(0)
    } catch {
      setError('Could not add variant. It may already exist.')
    }
  }

  return (
    <div className="space-y-3">
      <h3 className="font-medium text-brand-dark">Variants</h3>
      <Table className="bg-white border border-brand-peach rounded">
        <TableHeader>
          <TableRow>
            <TableHead>Colour</TableHead>
            <TableHead>Size</TableHead>
            <TableHead className="w-32">Stock</TableHead>
            <TableHead className="w-12" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(variants.data ?? []).map((v) => (
            <TableRow key={v.id}>
              <TableCell>
                <span className="inline-flex items-center gap-2">
                  <span
                    style={{ backgroundColor: v.color.hexCode }}
                    className="h-4 w-4 rounded-full border border-brand-peach"
                  />
                  {v.color.name}
                </span>
              </TableCell>
              <TableCell>{v.size}</TableCell>
              <TableCell>
                <Input
                  type="number"
                  min={0}
                  defaultValue={v.stockQuantity}
                  onBlur={(e) => {
                    const next = Number(e.target.value)
                    if (next !== v.stockQuantity && Number.isFinite(next)) {
                      updateStock.mutate({
                        productId,
                        variantId: v.id,
                        stockQuantity: next,
                      })
                    }
                  }}
                  className="h-8"
                />
              </TableCell>
              <TableCell>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() =>
                    removeVariant.mutate({ productId, variantId: v.id })
                  }
                  aria-label="Remove variant"
                >
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {(variants.data ?? []).length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-center text-brand-dark/60 py-6">
                No variants yet — add one below.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <form onSubmit={onAdd} className="grid grid-cols-[1fr_120px_120px_auto] gap-2 items-end">
        <div>
          <label className="block text-xs text-brand-dark mb-1">Colour</label>
          <Select
            value={colorId == null ? '' : String(colorId)}
            onValueChange={(v) => setColorId(Number(v))}
          >
            <SelectTrigger><SelectValue placeholder="Select colour" /></SelectTrigger>
            <SelectContent>
              {(colors.data ?? []).map((c) => (
                <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="block text-xs text-brand-dark mb-1">Size</label>
          <Select value={size} onValueChange={(v) => setSize(v as Size)}>
            <SelectTrigger><SelectValue placeholder="Size" /></SelectTrigger>
            <SelectContent>
              {SIZE_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="block text-xs text-brand-dark mb-1">Stock</label>
          <Input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(Number(e.target.value))}
          />
        </div>
        <Button type="submit" disabled={addVariant.isPending} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {addVariant.isPending ? 'Adding…' : 'Add'}
        </Button>
      </form>
      {error && <p className="text-destructive text-sm">{error}</p>}
    </div>
  )
}
```

- [ ] **Step 3: Implement `frontend/components/admin/ProductForm.tsx`**

```tsx
'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { useCategories } from '@/lib/queries'
import { productsApi } from '@/lib/api'
import { ProductImageUploader } from './ProductImageUploader'
import { VariantManager } from './VariantManager'
import type { Product } from '@/lib/types'

interface Props {
  product?: Product | null
  onSaved: (product: Product) => void
  onCancel: () => void
}

export function ProductForm({ product, onSaved, onCancel }: Props) {
  const categories = useCategories()
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState<number>(product?.price ?? 0)
  const [categoryId, setCategoryId] = useState<number | null>(product?.category?.id ?? null)
  const [limitedEdition, setLimitedEdition] = useState<boolean>(product?.limitedEdition ?? false)
  const [saving, setSaving] = useState(false)
  const [working, setWorking] = useState<Product | null>(product ?? null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (product) setWorking(product)
  }, [product])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (categoryId == null) {
      setError('Pick a category.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload = {
        name,
        description,
        price,
        category: { id: categoryId, name: categories.data?.find((c) => c.id === categoryId)?.name ?? '' },
        limitedEdition,
      }
      const saved = working
        ? await productsApi.update(working.id, payload as Partial<Product>)
        : await productsApi.create(payload as Partial<Product>)
      setWorking(saved)
      onSaved(saved)
    } catch {
      setError('Could not save product.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" rows={3} value={description ?? ''} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="price">Price (₹)</Label>
            <Input id="price" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(Number(e.target.value))} required />
          </div>
          <div>
            <Label>Category</Label>
            <Select
              value={categoryId == null ? '' : String(categoryId)}
              onValueChange={(v) => setCategoryId(Number(v))}
            >
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {(categories.data ?? []).map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={limitedEdition}
            onChange={(e) => setLimitedEdition(e.target.checked)}
          />
          <span>Mark as limited edition</span>
        </Label>
        {error && <p className="text-destructive text-sm">{error}</p>}
        <div className="flex items-center gap-2">
          <Button type="submit" disabled={saving} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
            {saving ? 'Saving…' : working ? 'Save changes' : 'Create product'}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel}>Close</Button>
        </div>
      </form>

      {working && (
        <>
          <Separator className="bg-brand-peach" />
          <ProductImageUploader product={working} onChange={setWorking} />
          <Separator className="bg-brand-peach" />
          <VariantManager productId={working.id} />
        </>
      )}
      {!working && (
        <p className="text-sm text-brand-dark/70">
          Save the product first — then you'll be able to upload images and add variants.
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Create `frontend/app/admin/products/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { ProductForm } from '@/components/admin/ProductForm'
import { useAdminProducts } from '@/lib/queries'
import { useQueryClient } from '@tanstack/react-query'
import { productsApi, API_BASE_URL } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
import { queryKeys } from '@/lib/queries'
import type { Product } from '@/lib/types'

function imgSrc(url: string | null | undefined) {
  if (!url) return '/placeholder.png'
  return url.startsWith('http') ? url : `${API_BASE_URL}${url}`
}

export default function AdminProductsPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useAdminProducts()
  const [editing, setEditing] = useState<Product | null>(null)
  const [creating, setCreating] = useState(false)

  async function onDelete(id: number) {
    if (!confirm('Delete this product? This cannot be undone.')) return
    await productsApi.remove(id)
    qc.invalidateQueries({ queryKey: queryKeys.adminProducts })
    qc.invalidateQueries({ queryKey: queryKeys.products })
  }

  const columns: Column<Product>[] = [
    {
      header: '',
      cell: (p) => (
        <div className="relative h-12 w-10 rounded overflow-hidden bg-brand-peach">
          <Image src={imgSrc(p.imageUrl)} alt="" fill sizes="40px" className="object-cover" />
        </div>
      ),
      className: 'w-16',
    },
    { header: 'Name', cell: (p) => <span className="font-medium text-brand-dark">{p.name}</span> },
    { header: 'Category', cell: (p) => p.category?.name ?? '—' },
    { header: 'Price', cell: (p) => formatPrice(p.price) },
    {
      header: 'Variants',
      cell: (p) => `${p.variants?.length ?? 0}`,
    },
    {
      header: '',
      cell: (p) => (
        <div className="flex items-center gap-1 justify-end">
          <Button size="icon" variant="ghost" onClick={() => setEditing(p)} aria-label="Edit">
            <Pencil className="h-4 w-4" />
          </Button>
          <Button size="icon" variant="ghost" onClick={() => onDelete(p.id)} aria-label="Delete">
            <Trash2 className="h-4 w-4 text-destructive" />
          </Button>
        </div>
      ),
      className: 'text-right',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-serif text-3xl text-brand-dark">Products</h1>
        <Dialog open={creating} onOpenChange={setCreating}>
          <DialogTrigger asChild>
            <Button className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
              <Plus className="h-4 w-4 mr-1" /> Add product
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>New product</DialogTitle></DialogHeader>
            <ProductForm
              product={null}
              onSaved={() => qc.invalidateQueries({ queryKey: queryKeys.adminProducts })}
              onCancel={() => setCreating(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <DataTable rows={data ?? []} columns={columns} rowKey={(p) => p.id} empty="No products yet." />
      )}

      <Dialog open={editing != null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Edit product</DialogTitle></DialogHeader>
          {editing && (
            <ProductForm
              product={editing}
              onSaved={(saved) => {
                qc.invalidateQueries({ queryKey: queryKeys.adminProducts })
                setEditing(saved)
              }}
              onCancel={() => setEditing(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
```

- [ ] **Step 5: Verify visually**

```bash
npm run dev
```

- [ ] `/admin/products` lists all products from `/api/admin/products` with thumbnails
- [ ] "Add product" opens a dialog; submitting creates and the table refreshes
- [ ] Edit dialog: change name → "Save changes" updates; Image uploader appears after first save
- [ ] Add an image → it appears in the grid; remove it → it disappears
- [ ] Variant manager: select a colour + size + stock → "Add" → variant appears in the table
- [ ] Stock input updates on blur (no save button needed)
- [ ] Trash icon removes a variant
- [ ] Delete a product → confirms, removes, table refreshes

- [ ] **Step 6: Commit**

```bash
git add frontend/components/admin/ProductImageUploader.tsx \
        frontend/components/admin/VariantManager.tsx \
        frontend/components/admin/ProductForm.tsx \
        frontend/app/admin/products/
git commit -m "feat(frontend): admin products CRUD with image upload and variant manager"
```

---

## Task 3: Admin Orders Page with Status Updates

**Files:**
- Create: `frontend/components/admin/OrderStatusSelect.tsx`
- Create: `frontend/app/admin/orders/page.tsx`

- [ ] **Step 1: Implement `frontend/components/admin/OrderStatusSelect.tsx`**

```tsx
'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAdminUpdateOrderStatus } from '@/lib/queries'
import type { OrderStatus } from '@/lib/types'

const OPTIONS: OrderStatus[] = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: number
  status: OrderStatus
}) {
  const update = useAdminUpdateOrderStatus()
  return (
    <Select
      value={status}
      onValueChange={(v) => update.mutate({ id: orderId, status: v })}
      disabled={update.isPending}
    >
      <SelectTrigger className="h-8 w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {OPTIONS.map((s) => (
          <SelectItem key={s} value={s}>{s}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
```

- [ ] **Step 2: Create `frontend/app/admin/orders/page.tsx`**

```tsx
'use client'

import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { OrderStatusSelect } from '@/components/admin/OrderStatusSelect'
import { useAdminOrders } from '@/lib/queries'
import { formatPrice } from '@/lib/utils'
import type { Order } from '@/lib/types'

export default function AdminOrdersPage() {
  const { data, isLoading } = useAdminOrders()

  const columns: Column<Order>[] = [
    {
      header: 'Order',
      cell: (o) => (
        <Link href={`/orders/${o.id}`} className="text-brand-dark font-medium hover:underline">
          #{o.id}
        </Link>
      ),
    },
    {
      header: 'Date',
      cell: (o) => new Date(o.createdAt).toLocaleString(),
    },
    {
      header: 'Customer',
      cell: (o) => o.shippingAddress?.fullName ?? '—',
    },
    {
      header: 'Items',
      cell: (o) => o.items.reduce((n, it) => n + it.quantity, 0),
    },
    {
      header: 'Total',
      cell: (o) => formatPrice(o.totalAmount),
    },
    {
      header: 'Payment',
      cell: (o) =>
        o.payment ? `${o.payment.method} (${o.payment.status})` : '—',
    },
    {
      header: 'Status',
      cell: (o) => <OrderStatusSelect orderId={o.id} status={o.status} />,
    },
  ]

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Orders</h1>
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <DataTable
          rows={data ?? []}
          columns={columns}
          rowKey={(o) => o.id}
          empty="No orders yet."
        />
      )}
    </div>
  )
}
```

- [ ] **Step 3: Verify visually**

- [ ] `/admin/orders` lists all orders with id, date, customer, items, total, payment, status
- [ ] Order ID links to `/orders/{id}` (the customer-facing receipt)
- [ ] Status dropdown updates the order — refresh the page and the new status persists
- [ ] Empty state shows "No orders yet."

- [ ] **Step 4: Commit**

```bash
git add frontend/components/admin/OrderStatusSelect.tsx frontend/app/admin/orders/
git commit -m "feat(frontend): admin orders page with inline status updates"
```

---

## Task 4: Admin Categories + Colours Pages

**Files:**
- Create: `frontend/app/admin/categories/page.tsx`
- Create: `frontend/app/admin/colors/page.tsx`

- [ ] **Step 1: Create `frontend/app/admin/categories/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { useCategories, queryKeys } from '@/lib/queries'
import { categoriesApi } from '@/lib/api'
import type { Category } from '@/lib/types'

export default function AdminCategoriesPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useCategories()
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setError(null)
    try {
      await categoriesApi.create(name.trim())
      qc.invalidateQueries({ queryKey: queryKeys.categories })
      setName('')
    } catch {
      setError('Could not create category.')
    } finally {
      setBusy(false)
    }
  }

  async function onDelete(id: number) {
    if (!confirm('Delete this category?')) return
    await categoriesApi.remove(id)
    qc.invalidateQueries({ queryKey: queryKeys.categories })
  }

  const columns: Column<Category>[] = [
    { header: 'Name', cell: (c) => c.name },
    {
      header: '',
      cell: (c) => (
        <Button size="icon" variant="ghost" onClick={() => onDelete(c.id)} aria-label="Delete category">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      ),
      className: 'text-right w-16',
    },
  ]

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Categories</h1>

      <form onSubmit={onCreate} className="bg-white border border-brand-peach rounded-lg p-4 mb-6 flex items-end gap-3">
        <div className="flex-1">
          <Label htmlFor="cat-name">New category</Label>
          <Input id="cat-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Nightwear" />
        </div>
        <Button type="submit" disabled={busy} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </form>
      {error && <p className="text-destructive text-sm mb-4">{error}</p>}

      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : (
        <DataTable rows={data ?? []} columns={columns} rowKey={(c) => c.id} empty="No categories yet." />
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/app/admin/colors/page.tsx`**

```tsx
'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { useColors, queryKeys } from '@/lib/queries'
import { colorsApi } from '@/lib/api'
import type { Color } from '@/lib/types'

export default function AdminColorsPage() {
  const qc = useQueryClient()
  const { data, isLoading } = useColors()
  const [name, setName] = useState('')
  const [hex, setHex] = useState('#FFDCDC')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    setError(null)
    try {
      await colorsApi.create(name.trim(), hex)
      qc.invalidateQueries({ queryKey: queryKeys.colors })
      setName('')
    } catch {
      setError('Could not create colour.')
    } finally {
      setBusy(false)
    }
  }

  async function onDelete(id: number) {
    if (!confirm('Delete this colour?')) return
    await colorsApi.remove(id)
    qc.invalidateQueries({ queryKey: queryKeys.colors })
  }

  const columns: Column<Color>[] = [
    {
      header: 'Swatch',
      cell: (c) => (
        <span
          className="inline-block h-6 w-6 rounded-full border border-brand-peach"
          style={{ backgroundColor: c.hexCode }}
          title={c.hexCode}
        />
      ),
      className: 'w-16',
    },
    { header: 'Name', cell: (c) => c.name },
    { header: 'Hex', cell: (c) => <code className="text-xs">{c.hexCode}</code> },
    {
      header: '',
      cell: (c) => (
        <Button size="icon" variant="ghost" onClick={() => onDelete(c.id)} aria-label="Delete colour">
          <Trash2 className="h-4 w-4 text-destructive" />
        </Button>
      ),
      className: 'text-right w-16',
    },
  ]

  return (
    <div className="max-w-2xl">
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Colours</h1>

      <form onSubmit={onCreate} className="bg-white border border-brand-peach rounded-lg p-4 mb-6 grid grid-cols-[1fr_140px_auto] items-end gap-3">
        <div>
          <Label htmlFor="col-name">Name</Label>
          <Input id="col-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Rose Gold" />
        </div>
        <div>
          <Label htmlFor="col-hex">Hex</Label>
          <Input id="col-hex" type="color" value={hex} onChange={(e) => setHex(e.target.value)} />
        </div>
        <Button type="submit" disabled={busy} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          <Plus className="h-4 w-4 mr-1" /> Add
        </Button>
      </form>
      {error && <p className="text-destructive text-sm mb-4">{error}</p>}

      {isLoading ? (
        <Skeleton className="h-32 w-full" />
      ) : (
        <DataTable rows={data ?? []} columns={columns} rowKey={(c) => c.id} empty="No colours yet." />
      )}
    </div>
  )
}
```

- [ ] **Step 3: Verify visually**

- [ ] `/admin/categories` shows the seeded categories (Full Length Leggings … Shimmer Shawl); add a new one; delete a custom one
- [ ] `/admin/colors` shows existing colours with swatches; native colour picker for hex; add and delete work
- [ ] After adding a colour, the variant manager on `/admin/products` (edit product) reflects it in its colour dropdown
- [ ] After adding a category, the "Browse by category" tiles on the home page show it after refresh

- [ ] **Step 4: Final type-check + tests + build**

```bash
npx tsc --noEmit && npm test && npm run build
```

Expected: All green.

- [ ] **Step 5: Commit**

```bash
git add frontend/app/admin/categories/ frontend/app/admin/colors/
git commit -m "feat(frontend): admin categories and colours management pages"
```

---

## Phase 4 Acceptance Checklist

After all four tasks complete, the admin can run the storefront end-to-end:

- [ ] `/admin` dashboard shows live counts (orders, pending, today's revenue, products)
- [ ] `/admin/products` supports create / edit / delete
- [ ] Editing a product allows multi-image upload + remove
- [ ] Variant manager adds/removes variants and edits stock inline
- [ ] `/admin/orders` lists every order; status dropdown updates the backend and reflects in `/account/orders` for the customer
- [ ] `/admin/categories` and `/admin/colors` add/remove items; changes propagate to the public shop and to the variant editor
- [ ] Non-admin users redirected to `/` from `/admin/*` (Phase 1 middleware unchanged)
- [ ] `npm test`, `npx tsc --noEmit`, and `npm run build` all pass

---

## Project Completion Checklist

After Phase 4, the entire Fashion-Blush frontend is shippable. Final pre-launch items, all client-blocked per spec §Open Items:

- [ ] Replace `NEXT_PUBLIC_RAZORPAY_KEY_ID` placeholder with the live Razorpay key once provided
- [ ] Replace `frontend/public/hero.png` and `frontend/public/placeholder.png` with brand assets
- [ ] Set production env vars in deploy target: `NEXT_PUBLIC_API_URL=https://api.fashionblushing.in`, `NEXT_PUBLIC_RAZORPAY_KEY_ID=<live>`
- [ ] Smoke-test login + checkout against the production backend + live Razorpay account

---

## Self-Review Notes

**Spec coverage (Phase 4 scope):** §2.6 AdminProductForm ✓ (name, description, category, price, limitedEdition toggle; multi-image uploader with preview + remove; VariantManager table with inline add/remove of size+colour+stock) — §2.5 `useAdminProducts`, `useAdminOrders`, `useAdminUpdateOrderStatus` ✓ — §2.7 Admin = Client ✓ — §2.8 admin role gate (Phase 1 middleware) verified.

**Type consistency:** `Column<T>` from DataTable reused across products/orders/categories/colours. `OrderStatus` literal list in OrderStatusSelect matches `lib/types.ts`. `useUpdateVariantStock` mutation arg shape matches the hook signature defined in Phase 1's `lib/queries.ts`.

**Placeholder scan:** No "TBD" / "implement later". Drag-and-drop image reorder mentioned in §2.6 is intentionally simplified to add/remove (reorder is a nice-to-have not yet supported by the backend's current image API — backend exposes only `POST /images` and `DELETE /images` by URL). Surface this as a follow-up if reorder is required for launch.
