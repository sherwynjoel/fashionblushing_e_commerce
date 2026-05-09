import type { ReactNode } from 'react'
import { AdminSidebar } from '@/components/admin/AdminSidebar'

export const metadata = {
  title: 'Admin — Fashion Blush',
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex bg-brand-cream min-h-[calc(100vh-4rem)]">
      <AdminSidebar />
      <main className="flex-1 p-8 overflow-x-auto">{children}</main>
    </div>
  )
}
