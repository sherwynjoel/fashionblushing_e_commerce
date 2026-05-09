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
      colorHex: selectedVariant.color.colorCode,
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
