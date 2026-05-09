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
} from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { ProductForm } from '@/components/admin/ProductForm'
import { useAdminProducts, queryKeys } from '@/lib/queries'
import { useQueryClient } from '@tanstack/react-query'
import { productsApi, API_BASE_URL } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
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
    { header: 'Variants', cell: (p) => `${p.variants?.length ?? 0}` },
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
        <Button onClick={() => setCreating(true)} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          <Plus className="h-4 w-4 mr-1" /> Add product
        </Button>
        <Dialog open={creating} onOpenChange={setCreating}>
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
