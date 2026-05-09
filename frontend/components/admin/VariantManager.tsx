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
                    style={{ backgroundColor: v.color.colorCode }}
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
                  onClick={() => removeVariant.mutate({ productId, variantId: v.id })}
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
