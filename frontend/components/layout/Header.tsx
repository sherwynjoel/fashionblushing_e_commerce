'use client'

import Link from 'next/link'
import { ShoppingBag, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCartStore, selectCartCount } from '@/store/cart'
import { useAuthStore } from '@/store/auth'
import { Nav } from './Nav'
import { MobileMenu } from './MobileMenu'

export function Header() {
  const cartCount = useCartStore(selectCartCount)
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
          <Link href="/cart" aria-label="Cart" className="relative">
            <Button variant="ghost" size="icon">
              <ShoppingBag className="h-5 w-5" />
            </Button>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-pink text-brand-dark text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  )
}
