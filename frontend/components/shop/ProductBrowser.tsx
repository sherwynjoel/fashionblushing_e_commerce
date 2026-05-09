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
