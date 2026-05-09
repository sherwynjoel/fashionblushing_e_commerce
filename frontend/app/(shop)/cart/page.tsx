'use client'

import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { CartItem } from '@/components/cart/CartItem'
import { CartSummary } from '@/components/cart/CartSummary'
import { Button } from '@/components/ui/button'

export default function CartPage() {
  const items = useCartStore((s) => s.items)

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl text-brand-dark mb-8">Your bag</h1>
      {items.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-brand-dark/70 mb-4">Your bag is empty.</p>
          <Link href="/products">
            <Button className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
              Start shopping
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-[1fr_320px] gap-12">
          <div>
            {items.map((it) => (
              <CartItem key={it.variantId} item={it} />
            ))}
          </div>
          <aside className="bg-white rounded-lg border border-brand-peach p-6 h-fit">
            <h2 className="font-serif text-xl text-brand-dark mb-4">Summary</h2>
            <CartSummary />
            <Link href="/checkout" className="block mt-6">
              <Button className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
                Proceed to checkout
              </Button>
            </Link>
          </aside>
        </div>
      )}
    </div>
  )
}
