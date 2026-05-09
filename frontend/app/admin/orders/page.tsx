'use client'

import Link from 'next/link'
import { Skeleton } from '@/components/ui/skeleton'
import { DataTable, type Column } from '@/components/admin/DataTable'
import { OrderStatusSelect } from '@/components/admin/OrderStatusSelect'
import { useAdminOrders } from '@/lib/queries'
import { formatPrice } from '@/lib/utils'
import type { Order } from '@/lib/types'

export default function AdminOrdersPage() {
  const { data, isLoading } = useAdminOrders()

  const columns: Column<Order>[] = [
    {
      header: 'Order',
      cell: (o) => (
        <Link href={`/orders/${o.id}`} className="text-brand-dark font-medium hover:underline">
          #{o.id}
        </Link>
      ),
    },
    {
      header: 'Date',
      cell: (o) => new Date(o.orderDate).toLocaleString(),
    },
    {
      header: 'Customer',
      cell: (o) => o.shippingAddress
        ? `${o.shippingAddress.firstName} ${o.shippingAddress.lastName}`
        : '—',
    },
    {
      header: 'Items',
      cell: (o) => o.items.reduce((n, it) => n + it.quantity, 0),
    },
    {
      header: 'Total',
      cell: (o) => formatPrice(o.totalAmount),
    },
    {
      header: 'Payment',
      cell: (o) => o.payment ? `${o.payment.method} (${o.payment.status})` : '—',
    },
    {
      header: 'Status',
      cell: (o) => <OrderStatusSelect orderId={o.id} status={o.status} />,
    },
  ]

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Orders</h1>
      {isLoading ? (
        <div className="space-y-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      ) : (
        <DataTable
          rows={data ?? []}
          columns={columns}
          rowKey={(o) => o.id}
          empty="No orders yet."
        />
      )}
    </div>
  )
}
