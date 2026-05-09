import { useCartStore, selectCartTotal, selectCartCount } from '@/store/cart'

const sample = {
  productId: 1,
  variantId: 10,
  name: 'Shimmer Leggings',
  image: '/img.jpg',
  size: 'M',
  color: 'Rose Gold',
  colorHex: '#FFD6BA',
  price: 499,
  qty: 1,
}

describe('useCartStore', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] })
  })

  test('addItem adds a new item', () => {
    useCartStore.getState().addItem({ ...sample })
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].variantId).toBe(10)
  })

  test('addItem on existing variantId increments qty (not duplicates)', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().addItem({ ...sample, qty: 2 })
    expect(useCartStore.getState().items).toHaveLength(1)
    expect(useCartStore.getState().items[0].qty).toBe(3)
  })

  test('different variantId is treated as a separate line', () => {
    useCartStore.getState().addItem({ ...sample, variantId: 10 })
    useCartStore.getState().addItem({ ...sample, variantId: 11, size: 'L' })
    expect(useCartStore.getState().items).toHaveLength(2)
  })

  test('removeItem removes by variantId', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().removeItem(10)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  test('updateQty sets the quantity', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().updateQty(10, 5)
    expect(useCartStore.getState().items[0].qty).toBe(5)
  })

  test('updateQty with qty <= 0 removes the line', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().updateQty(10, 0)
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  test('clearCart empties items', () => {
    useCartStore.getState().addItem({ ...sample })
    useCartStore.getState().clearCart()
    expect(useCartStore.getState().items).toHaveLength(0)
  })

  test('selectCartTotal sums price × qty', () => {
    useCartStore.getState().addItem({ ...sample, qty: 2 })
    useCartStore.getState().addItem({ ...sample, variantId: 11, price: 700, qty: 1 })
    expect(selectCartTotal(useCartStore.getState())).toBe(1698)
  })

  test('selectCartCount sums qty across lines', () => {
    useCartStore.getState().addItem({ ...sample, qty: 2 })
    useCartStore.getState().addItem({ ...sample, variantId: 11, qty: 3 })
    expect(selectCartCount(useCartStore.getState())).toBe(5)
  })
})
