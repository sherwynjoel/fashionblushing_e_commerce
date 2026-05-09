'use client'

import Link from 'next/link'
import { User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/auth'
import { Nav } from './Nav'
import { MobileMenu } from './MobileMenu'
import { CartDrawer } from '@/components/cart/CartDrawer'

export function Header() {
  const isAuthenticated = useAuthStore((s) => s.accessToken !== null)

  return (
    <header className="sticky top-0 z-40 bg-brand-cream/95 backdrop-blur border-b border-brand-peach">
      <div className="container mx-auto flex items-center justify-between px-4 h-16">
        <div className="flex items-center gap-4">
          <MobileMenu />
          <Link href="/" className="font-serif text-xl text-brand-dark">
            Fashion Blush
          </Link>
        </div>
        <div className="hidden md:block">
          <Nav />
        </div>
        <div className="flex items-center gap-2">
          <Link href={isAuthenticated ? '/account/profile' : '/login'} aria-label="Account">
            <Button variant="ghost" size="icon">
              <User className="h-5 w-5" />
            </Button>
          </Link>
          <CartDrawer />
        </div>
      </div>
    </header>
  )
}
