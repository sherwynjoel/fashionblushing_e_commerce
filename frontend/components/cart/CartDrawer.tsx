'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ShoppingBag } from 'lucide-react'
import { useCartStore, selectCartCount } from '@/store/cart'
import { CartItem } from './CartItem'
import { CartSummary } from './CartSummary'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

export function CartDrawer() {
  const [open, setOpen] = useState(false)
  const items = useCartStore((s) => s.items)
  const count = useCartStore(selectCartCount)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        className="relative inline-flex items-center justify-center rounded-md p-2 text-brand-dark hover:bg-black/5 transition-colors"
        aria-label="Open cart"
      >
        <ShoppingBag className="h-5 w-5" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-brand-pink text-brand-dark text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium pointer-events-none">
            {count}
          </span>
        )}
      </SheetTrigger>
      <SheetContent side="right" className="bg-brand-cream w-full sm:max-w-md flex flex-col p-0">
        <SheetHeader className="border-b border-brand-peach px-6 py-4">
          <SheetTitle className="font-serif text-xl text-brand-dark">
            Your bag
          </SheetTitle>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center text-brand-dark/70 px-6">
            <ShoppingBag className="h-12 w-12 mb-4 opacity-30" />
            <p>Your bag is empty.</p>
            <Link
              href="/products"
              className="mt-4 underline"
              onClick={() => setOpen(false)}
            >
              Start shopping
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-6">
              {items.map((it) => (
                <CartItem key={it.variantId} item={it} />
              ))}
            </div>
            <div className="border-t border-brand-peach px-6 pt-4 pb-6 space-y-4">
              <CartSummary />
              <Link href="/checkout" onClick={() => setOpen(false)} className="block">
                <Button className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
                  Proceed to checkout
                </Button>
              </Link>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
