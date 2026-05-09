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
