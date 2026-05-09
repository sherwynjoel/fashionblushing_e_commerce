import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { serverFetch } from '@/lib/api'
import type { Category, Product } from '@/lib/types'

async function safeFetch<T>(path: string, fallback: T): Promise<T> {
  try {
    return await serverFetch<T>(path)
  } catch {
    return fallback
  }
}

export default async function HomePage() {
  const [newest, categories] = await Promise.all([
    safeFetch<Product[]>('/api/products/newest/8', []),
    safeFetch<Category[]>('/api/categories', []),
  ])

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-pink/40">
        <div className="container mx-auto px-4 py-20 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 className="font-serif text-5xl text-brand-dark leading-tight">
              Soft, sparkly, every day.
            </h1>
            <p className="mt-4 text-brand-dark/80 max-w-md">
              Curated leggings, jeggings, and shimmer wear from Coimbatore.
              Sized XS to XXL, in every shade you love.
            </p>
            <Link href="/products">
              <Button className="mt-6 bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
                Shop the collection
              </Button>
            </Link>
          </div>
          <div className="relative aspect-square rounded-lg overflow-hidden bg-brand-peach">
            <Image
              src="/hero.png"
              alt=""
              fill
              priority
              sizes="(min-width:768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="container mx-auto px-4 py-16">
          <h2 className="font-serif text-3xl text-brand-dark mb-8">Browse by category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.slice(0, 8).map((cat) => (
              <Link
                key={cat.id}
                href={`/products?category=${encodeURIComponent(cat.name)}`}
                className="bg-brand-peach hover:bg-brand-apricot transition-colors rounded-lg p-6 text-center"
              >
                <span className="text-brand-dark font-medium">{cat.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Newest */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <h2 className="font-serif text-3xl text-brand-dark">Just in</h2>
          <Link href="/products" className="text-brand-dark hover:underline">
            View all →
          </Link>
        </div>
        <ProductGrid products={newest} />
      </section>
    </div>
  )
}
