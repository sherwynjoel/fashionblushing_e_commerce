import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface CartItem {
  productId: number
  variantId: number
  name: string
  image: string
  size: string
  color: string
  colorHex: string
  price: number
  qty: number
}

interface CartStore {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (variantId: number) => void
  updateQty: (variantId: number, qty: number) => void
  clearCart: () => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId ? { ...i, qty: i.qty + item.qty } : i
              ),
            }
          }
          return { items: [...state.items, item] }
        }),
      removeItem: (variantId) =>
        set((state) => ({
          items: state.items.filter((i) => i.variantId !== variantId),
        })),
      updateQty: (variantId, qty) =>
        set((state) => {
          if (qty <= 0) {
            return { items: state.items.filter((i) => i.variantId !== variantId) }
          }
          return {
            items: state.items.map((i) =>
              i.variantId === variantId ? { ...i, qty } : i
            ),
          }
        }),
      clearCart: () => set({ items: [] }),
    }),
    { name: 'fashion-blush-cart' }
  )
)

export const selectCartTotal = (state: CartStore): number =>
  state.items.reduce((sum, i) => sum + i.price * i.qty, 0)

export const selectCartCount = (state: CartStore): number =>
  state.items.reduce((sum, i) => sum + i.qty, 0)
