'use client'

import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyOrders } from '@/lib/queries'
import { formatPrice } from '@/lib/utils'
import { OrderStatusBadge } from '@/components/account/OrderStatusBadge'

export default function MyOrdersPage() {
  const { data, isLoading } = useMyOrders()

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className="py-12 text-center text-brand-dark/70">
        <p className="mb-4">You haven&apos;t placed any orders yet.</p>
        <Link href="/products" className="underline text-brand-dark">
          Start shopping
        </Link>
      </div>
    )
  }

  return (
    <ul className="space-y-3">
      {data.map((order) => (
        <li key={order.id}>
          <Link
            href={`/orders/${order.id}`}
            className="block bg-white border border-brand-peach rounded-lg p-4 hover:shadow transition-shadow"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-brand-dark">Order #{order.id}</span>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="flex items-center justify-between text-sm text-brand-dark/70">
              <span>{new Date(order.orderDate).toLocaleDateString()}</span>
              <span className="font-medium text-brand-dark">{formatPrice(order.totalAmount)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}
