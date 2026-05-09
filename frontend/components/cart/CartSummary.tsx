'use client'

import { useCartStore, selectCartTotal } from '@/store/cart'
import { formatPrice } from '@/lib/utils'

export function CartSummary() {
  const subtotal = useCartStore(selectCartTotal)
  const shipping = subtotal > 0 ? 49 : 0
  const total = subtotal + shipping

  return (
    <div className="space-y-2 text-sm">
      <div className="flex justify-between">
        <span>Subtotal</span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className="flex justify-between">
        <span>Shipping</span>
        <span>{subtotal > 0 ? formatPrice(shipping) : '—'}</span>
      </div>
      <hr className="border-brand-peach" />
      <div className="flex justify-between font-semibold text-brand-dark text-base">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>
    </div>
  )
}
