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
