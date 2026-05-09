import { render, screen } from '@testing-library/react'
import { ProductCard } from '@/components/shop/ProductCard'
import type { Product } from '@/lib/types'

const mockProduct: Product = {
  id: 1,
  name: 'Shimmer Leggings',
  description: 'Sparkly stretch leggings',
  price: 599,
  imageUrl: '/uploads/leggings.jpg',
  limitedEdition: false,
  category: { id: 1, name: 'Shimmer Leggings' },
  productImages: [],
  variants: [
    {
      id: 10,
      color: { id: 1, name: 'Rose Gold', colorCode: '#FFD6BA' },
      size: 'M',
      stockQuantity: 5,
    },
    {
      id: 11,
      color: { id: 2, name: 'Black', colorCode: '#000000' },
      size: 'L',
      stockQuantity: 3,
    },
  ],
}

describe('ProductCard', () => {
  test('renders name and price', () => {
    render(<ProductCard product={mockProduct} />)
    expect(screen.getByRole('heading', { name: 'Shimmer Leggings' })).toBeInTheDocument()
    expect(screen.getByText('₹599')).toBeInTheDocument()
  })

  test('renders one swatch per unique colour in variants', () => {
    render(<ProductCard product={mockProduct} />)
    const swatches = screen.getAllByLabelText(/colour/i)
    expect(swatches).toHaveLength(2)
  })

  test('links to product detail page', () => {
    render(<ProductCard product={mockProduct} />)
    const link = screen.getByRole('link', { name: /view shimmer leggings/i })
    expect(link).toHaveAttribute('href', '/products/1')
  })
})
