'use client'

import Image from 'next/image'
import { useCartStore, selectCartTotal } from '@/store/cart'
import { formatPrice } from '@/lib/utils'
import { Separator } from '@/components/ui/separator'

const SHIPPING = 49

export function OrderSummary() {
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore(selectCartTotal)
  const total = subtotal + (subtotal > 0 ? SHIPPING : 0)

  return (
    <aside className="bg-white border border-brand-peach rounded-lg p-6 h-fit">
      <h2 className="font-serif text-xl text-brand-dark mb-4">Order summary</h2>
      <ul className="space-y-3 mb-4">
        {items.map((it) => (
          <li key={it.variantId} className="flex gap-3 text-sm">
            <div className="relative h-14 w-12 flex-shrink-0 rounded overflow-hidden bg-brand-peach">
              <Image src={it.image} alt={it.name} fill sizes="48px" className="object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium text-brand-dark line-clamp-1">{it.name}</p>
              <p className="text-xs text-brand-dark/70">
                {it.size} &bull; {it.color} &times; {it.qty}
              </p>
            </div>
            <span className="font-medium">{formatPrice(it.price * it.qty)}</span>
          </li>
        ))}
      </ul>
      <Separator className="bg-brand-peach my-3" />
      <div className="space-y-1 text-sm">
        <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(SHIPPING)}</span></div>
        <Separator className="bg-brand-peach my-2" />
        <div className="flex justify-between font-semibold text-brand-dark text-base">
          <span>Total</span><span>{formatPrice(total)}</span>
        </div>
      </div>
    </aside>
  )
}

export const SHIPPING_FEE = SHIPPING
