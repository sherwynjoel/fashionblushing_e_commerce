import Link from 'next/link'
import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container mx-auto px-4 py-16 max-w-md">
      <Link href="/" className="block text-center font-serif text-2xl text-brand-dark mb-8">
        Fashion Blush
      </Link>
      <div className="bg-white border border-brand-peach rounded-lg p-8">{children}</div>
    </div>
  )
}
