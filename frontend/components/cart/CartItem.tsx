'use client'

import Image from 'next/image'
import { X } from 'lucide-react'
import { useCartStore, type CartItem as CartLine } from '@/store/cart'
import { formatPrice } from '@/lib/utils'

export function CartItem({ item }: { item: CartLine }) {
  const updateQty = useCartStore((s) => s.updateQty)
  const removeItem = useCartStore((s) => s.removeItem)

  return (
    <div className="flex gap-3 py-4 border-b border-brand-peach last:border-0">
      <div className="relative h-20 w-16 flex-shrink-0 rounded overflow-hidden bg-brand-peach">
        <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-brand-dark line-clamp-1">{item.name}</p>
        <p className="text-xs text-brand-dark/70">
          Size {item.size} &bull;{' '}
          <span style={{ color: item.colorHex }}>&#9679;</span> {item.color}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center border border-brand-peach rounded text-sm">
            <button
              onClick={() => updateQty(item.variantId, item.qty - 1)}
              className="px-2 py-1 hover:bg-brand-peach"
              aria-label="Decrease quantity"
            >
              &minus;
            </button>
            <span className="px-3 min-w-[2rem] text-center">{item.qty}</span>
            <button
              onClick={() => updateQty(item.variantId, item.qty + 1)}
              className="px-2 py-1 hover:bg-brand-peach"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>
          <span className="font-medium text-brand-dark">
            {formatPrice(item.price * item.qty)}
          </span>
        </div>
      </div>
      <button
        onClick={() => removeItem(item.variantId)}
        aria-label="Remove from cart"
        className="text-brand-dark/50 hover:text-red-500"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
