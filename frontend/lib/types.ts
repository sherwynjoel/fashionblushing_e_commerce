// Domain types matching the backend JPA entities (camelCase JSON)

export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL'
export const SIZE_OPTIONS: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
export type PaymentMethod = 'RAZORPAY' | 'COD'
export type Role = 'USER' | 'ADMIN'

export interface Category {
  id: number
  name: string
}

export interface Color {
  id: number
  name: string
  hexCode: string
}

export interface ProductImage {
  id: number
  imageUrl: string
  displayOrder: number
}

export interface ProductVariant {
  id: number
  color: Color
  size: Size
  stockQuantity: number
}

export interface Product {
  id: number
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  limitedEdition: boolean | null
  category: Category
  productImages: ProductImage[]
  variants: ProductVariant[]
  imageUrls?: string[]
  availableColors?: Color[]
  totalStock?: number
}

export interface Address {
  id: number
  fullName: string
  phone: string
  street: string
  city: string
  state: string
  pincode: string
  country: string
}

export interface OrderItem {
  id: number
  productId: number
  productName: string
  productImage: string | null
  size: string
  color: string
  variantId: number | null
  quantity: number
  price: number
}

export interface Payment {
  id: number
  amount: number
  status: PaymentStatus
  method: PaymentMethod
  razorpayOrderId: string | null
  razorpayPaymentId: string | null
}

export interface Order {
  id: number
  status: OrderStatus
  totalAmount: number
  createdAt: string
  items: OrderItem[]
  shippingAddress: Address
  payment: Payment | null
}

export interface User {
  id: number
  email: string
  firstName: string
  lastName: string
  phone: string | null
  role: Role
}

// Auth payloads
export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface AuthResponse {
  accessToken: string
  user: User
}

// Order payloads
export interface CartLine {
  variantId: number
  quantity: number
  price: number
}

export interface CreateOrderRequest {
  addressId: number
  items: CartLine[]
  paymentMethod: PaymentMethod
  notes?: string
}

export interface RazorpayCreateOrderRequest {
  orderId: number
}

export interface RazorpayCreateOrderResponse {
  razorpayOrderId: string
  amount: number
  currency: string
}

export interface RazorpayVerifyRequest {
  orderId: number
  razorpayOrderId: string
  razorpayPaymentId: string
  razorpaySignature: string
}

// Variant payloads
export interface ProductVariantRequest {
  colorId: number
  size: Size
  stockQuantity: number
}

// Razorpay JS SDK (loaded via <Script>)
export interface RazorpayCheckoutOptions {
  key: string
  amount: number
  currency: string
  name: string
  description?: string
  order_id: string
  handler: (response: RazorpayPaymentResponse) => void
  prefill?: { name?: string; email?: string; contact?: string }
  theme?: { color?: string }
  modal?: { ondismiss?: () => void }
}

export interface RazorpayPaymentResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayCheckoutOptions) => { open: () => void }
  }
}
