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
