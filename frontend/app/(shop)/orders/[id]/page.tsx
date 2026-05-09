'use client'

import { use, useEffect } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { CheckCircle2 } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { Separator } from '@/components/ui/separator'
import { useOrder } from '@/lib/queries'
import { useAuthStore } from '@/store/auth'
import { OrderStatusBadge } from '@/components/account/OrderStatusBadge'
import { formatPrice } from '@/lib/utils'

export default function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const numId = Number(id)
  const router = useRouter()
  const isAuthenticated = useAuthStore((s) => s.accessToken !== null)
  const { data, isLoading, isError } = useOrder(numId)

  useEffect(() => {
    if (!isAuthenticated) router.push(`/login?next=/orders/${id}`)
  }, [isAuthenticated, router, id])

  if (!isAuthenticated) return null

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-3xl space-y-4">
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-2xl text-brand-dark mb-4">Order not found</h1>
        <Link href="/account/orders" className="underline text-brand-dark">
          View your orders
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-10">
        <CheckCircle2 className="h-12 w-12 mx-auto text-green-600 mb-3" />
        <h1 className="font-serif text-3xl text-brand-dark">Thank you for your order</h1>
        <p className="text-brand-dark/70 mt-2">
          Order <strong>#{data.id}</strong> &middot; placed {new Date(data.orderDate).toLocaleString()}
        </p>
        <div className="mt-3 flex items-center justify-center gap-3">
          <OrderStatusBadge status={data.status} />
          <span className="text-brand-dark/70 text-sm">
            Payment: {data.payment?.method ?? '—'} ({data.payment?.status ?? '—'})
          </span>
        </div>
      </div>

      <section className="bg-white border border-brand-peach rounded-lg p-6 mb-6">
        <h2 className="font-serif text-xl text-brand-dark mb-4">Items</h2>
        <ul className="space-y-3">
          {data.items.map((it) => (
            <li key={it.id} className="flex gap-3">
              <div className="relative h-16 w-14 flex-shrink-0 rounded overflow-hidden bg-brand-peach">
                {it.productImage && (
                  <Image src={it.productImage} alt={it.productName} fill sizes="56px" className="object-cover" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-medium text-brand-dark">{it.productName}</p>
                <p className="text-sm text-brand-dark/70">
                  Size {it.size} &bull; {it.color} &times; {it.quantity}
                </p>
              </div>
              <span className="font-medium">{formatPrice(it.price * it.quantity)}</span>
            </li>
          ))}
        </ul>
        <Separator className="bg-brand-peach my-4" />
        <div className="flex justify-between font-semibold text-brand-dark">
          <span>Total</span>
          <span>{formatPrice(data.totalAmount)}</span>
        </div>
      </section>

      <section className="bg-white border border-brand-peach rounded-lg p-6 mb-6">
        <h2 className="font-serif text-xl text-brand-dark mb-3">Shipping address</h2>
        <p className="text-brand-dark">{data.shippingAddress.firstName} {data.shippingAddress.lastName}</p>
        <p className="text-sm text-brand-dark/80">
          {data.shippingAddress.street}<br />
          {data.shippingAddress.city}, {data.shippingAddress.state} {data.shippingAddress.zipCode}
        </p>
        <p className="text-sm text-brand-dark/70 mt-1">{data.shippingAddress.phoneNumber}</p>
      </section>

      <div className="text-center">
        <Link href="/account/orders" className="underline text-brand-dark">
          View all my orders
        </Link>
      </div>
    </div>
  )
}
