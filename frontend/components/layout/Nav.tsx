'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/products', label: 'Shop' },
  { href: '/kids', label: 'Kids' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function Nav({ orientation = 'horizontal' }: { orientation?: 'horizontal' | 'vertical' }) {
  const pathname = usePathname()
  return (
    <nav
      className={cn(
        'flex gap-6 text-sm font-medium',
        orientation === 'vertical' && 'flex-col gap-4 text-base'
      )}
    >
      {NAV_LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={cn(
            'text-brand-dark hover:text-brand-dark/70 transition-colors',
            pathname === link.href && 'underline underline-offset-4'
          )}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  )
}
