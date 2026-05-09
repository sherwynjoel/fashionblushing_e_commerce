import { formatPrice, cn } from '@/lib/utils'

describe('formatPrice', () => {
  test('formats integer rupees with no decimals', () => {
    expect(formatPrice(499)).toBe('₹499')
  })

  test('formats fractional rupees with two decimals', () => {
    expect(formatPrice(1299.5)).toBe('₹1,299.50')
  })

  test('formats large amounts with thousands separator', () => {
    expect(formatPrice(125000)).toBe('₹1,25,000')
  })

  test('handles zero', () => {
    expect(formatPrice(0)).toBe('₹0')
  })
})

describe('cn', () => {
  test('merges class names', () => {
    expect(cn('px-4', 'py-2')).toBe('px-4 py-2')
  })

  test('skips falsy values', () => {
    expect(cn('base', false && 'hidden', null, undefined, 'visible')).toBe('base visible')
  })
})
