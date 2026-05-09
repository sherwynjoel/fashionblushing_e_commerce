import Link from 'next/link'
import type { ReactNode } from 'react'

const TABS = [
  { href: '/account/profile', label: 'Profile' },
  { href: '/account/orders', label: 'Orders' },
]

export default function AccountLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl text-brand-dark mb-8">My account</h1>
      <div className="grid md:grid-cols-[200px_1fr] gap-8">
        <nav className="flex md:flex-col gap-4 border-b md:border-b-0 md:border-r border-brand-peach pb-4 md:pb-0 md:pr-6">
          {TABS.map((t) => (
            <Link key={t.href} href={t.href} className="text-brand-dark hover:underline">
              {t.label}
            </Link>
          ))}
        </nav>
        <section>{children}</section>
      </div>
    </div>
  )
}
