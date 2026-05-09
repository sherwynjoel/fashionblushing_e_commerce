'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Package, ShoppingCart, Tag, Palette } from 'lucide-react'
import { cn } from '@/lib/utils'

const ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { href: '/admin/categories', label: 'Categories', icon: Tag },
  { href: '/admin/colors', label: 'Colours', icon: Palette },
]

export function AdminSidebar() {
  const pathname = usePathname()
  return (
    <aside className="border-r border-brand-peach bg-white min-h-screen w-56 p-4">
      <Link href="/admin" className="block font-serif text-lg text-brand-dark mb-6">
        Fashion Blush
        <span className="block text-xs text-brand-dark/60">Admin</span>
      </Link>
      <nav className="space-y-1">
        {ITEMS.map((item) => {
          const Icon = item.icon
          const active = pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href))
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded text-sm',
                active
                  ? 'bg-brand-pink text-brand-dark font-medium'
                  : 'text-brand-dark/80 hover:bg-brand-peach'
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
