import Image from 'next/image'
import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { formatPrice } from '@/lib/utils'
import type { Color, Product } from '@/lib/types'
import { API_BASE_URL } from '@/lib/api'

function uniqueColors(product: Product): Color[] {
  const seen = new Map<number, Color>()
  for (const v of product.variants ?? []) {
    if (!seen.has(v.color.id)) seen.set(v.color.id, v.color)
  }
  return Array.from(seen.values())
}

function resolveImage(url: string | null | undefined): string {
  if (!url) return '/placeholder.png'
  if (url.startsWith('http')) return url
  return `${API_BASE_URL}${url}`
}

export function ProductCard({ product }: { product: Product }) {
  const colors = uniqueColors(product)
  const visibleColors = colors.slice(0, 4)
  const extra = colors.length - visibleColors.length

  return (
    <Link
      href={`/products/${product.id}`}
      aria-label={`View ${product.name}`}
      className="group rounded-lg overflow-hidden bg-white border border-brand-peach hover:shadow-lg hover:shadow-brand-peach/40 transition-shadow"
    >
      <div className="relative aspect-[4/5] bg-brand-cream overflow-hidden">
        <Image
          src={resolveImage(product.imageUrl)}
          alt={product.name}
          fill
          sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {product.limitedEdition && (
          <Badge className="absolute top-2 left-2 bg-brand-apricot text-brand-dark">
            Limited
          </Badge>
        )}
      </div>
      <div className="p-4 space-y-2">
        <Badge variant="secondary" className="bg-brand-peach text-brand-dark text-xs">
          {product.category.name}
        </Badge>
        <h3 className="font-medium text-brand-dark line-clamp-1">{product.name}</h3>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-brand-dark">{formatPrice(product.price)}</span>
          <div className="flex items-center gap-1">
            {visibleColors.map((c) => (
              <span
                key={c.id}
                aria-label={`Colour ${c.name}`}
                title={c.name}
                style={{ backgroundColor: c.colorCode }}
                className="h-4 w-4 rounded-full border border-brand-peach"
              />
            ))}
            {extra > 0 && (
              <span className="text-xs text-brand-dark/70">+{extra}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
