'use client'

import Link from 'next/link'
import { ShoppingCart, Package, Coins, Clock } from 'lucide-react'
import { StatCard } from '@/components/admin/StatCard'
import { useAdminOrders, useAdminProducts } from '@/lib/queries'
import { formatPrice } from '@/lib/utils'

function isToday(iso: string): boolean {
  const d = new Date(iso)
  const t = new Date()
  return (
    d.getFullYear() === t.getFullYear() &&
    d.getMonth() === t.getMonth() &&
    d.getDate() === t.getDate()
  )
}

export default function AdminDashboardPage() {
  const orders = useAdminOrders()
  const products = useAdminProducts()

  const totalOrders = orders.data?.length ?? 0
  const pending = orders.data?.filter((o) => o.status === 'PENDING').length ?? 0
  const todayRevenue =
    orders.data
      ?.filter((o) => isToday(o.orderDate) && o.payment?.status === 'SUCCESS')
      .reduce((sum, o) => sum + o.totalAmount, 0) ?? 0
  const totalProducts = products.data?.length ?? 0

  return (
    <div>
      <h1 className="font-serif text-3xl text-brand-dark mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total orders" value={String(totalOrders)} icon={<ShoppingCart className="h-4 w-4" />} />
        <StatCard label="Pending orders" value={String(pending)} icon={<Clock className="h-4 w-4" />} />
        <StatCard label="Revenue today" value={formatPrice(todayRevenue)} icon={<Coins className="h-4 w-4" />} hint="Razorpay paid only" />
        <StatCard label="Products" value={String(totalProducts)} icon={<Package className="h-4 w-4" />} />
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Link href="/admin/products" className="bg-white border border-brand-peach rounded-lg p-5 hover:shadow">
          <p className="font-medium text-brand-dark">Manage products →</p>
          <p className="text-sm text-brand-dark/70">Add new arrivals, edit details, manage variants.</p>
        </Link>
        <Link href="/admin/orders" className="bg-white border border-brand-peach rounded-lg p-5 hover:shadow">
          <p className="font-medium text-brand-dark">Process orders →</p>
          <p className="text-sm text-brand-dark/70">Update statuses as you ship.</p>
        </Link>
      </div>
    </div>
  )
}
