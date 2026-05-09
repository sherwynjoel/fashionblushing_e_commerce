import { notFound } from 'next/navigation'
import { ImageGallery } from '@/components/shop/ImageGallery'
import { AddToCartPanel } from '@/components/shop/AddToCartPanel'
import { serverFetch } from '@/lib/api'
import type { Product } from '@/lib/types'

async function loadProduct(id: number): Promise<Product | null> {
  try {
    return await serverFetch<Product>(`/api/products/${id}`)
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const product = await loadProduct(Number(id))
  return {
    title: product ? `${product.name} — Fashion Blush` : 'Product — Fashion Blush',
    description: product?.description ?? undefined,
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const numId = Number(id)
  if (!Number.isFinite(numId)) notFound()

  const product = await loadProduct(numId)
  if (!product) notFound()

  const images: string[] = product.productImages?.length
    ? product.productImages
        .slice()
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .map((p) => p.imageUrl)
    : product.imageUrl
      ? [product.imageUrl]
      : []

  return (
    <div className="container mx-auto px-4 py-12 grid md:grid-cols-2 gap-12">
      <ImageGallery images={images} name={product.name} />
      <AddToCartPanel product={product} />
    </div>
  )
}
