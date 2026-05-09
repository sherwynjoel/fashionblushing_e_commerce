import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '@/store/auth'
import type {
  Address,
  AuthResponse,
  Category,
  Color,
  CreateOrderRequest,
  LoginRequest,
  Order,
  Product,
  ProductVariant,
  ProductVariantRequest,
  RazorpayCreateOrderRequest,
  RazorpayCreateOrderResponse,
  RazorpayVerifyRequest,
  RegisterRequest,
  User,
} from './types'

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080'

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshing: Promise<string> | null = null

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes('/api/auth/')
    ) {
      original._retry = true
      try {
        if (!refreshing) {
          refreshing = axios
            .post<AuthResponse>(
              `${API_BASE_URL}/api/auth/refresh`,
              {},
              { withCredentials: true }
            )
            .then((r) => {
              useAuthStore.getState().setAuth(r.data.user, r.data.accessToken)
              return r.data.accessToken
            })
            .finally(() => {
              refreshing = null
            })
        }
        const newToken = await refreshing
        original.headers.Authorization = `Bearer ${newToken}`
        return api(original)
      } catch {
        useAuthStore.getState().logout()
        return Promise.reject(error)
      }
    }
    return Promise.reject(error)
  }
)

export async function serverFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    next: { revalidate: 60 },
    ...init,
  })
  if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${path}`)
  return res.json() as Promise<T>
}

// Auth
export const authApi = {
  login: (body: LoginRequest) =>
    api.post<AuthResponse>('/api/auth/login', body).then((r) => r.data),
  register: (body: RegisterRequest) =>
    api.post<AuthResponse>('/api/auth/register', body).then((r) => r.data),
  logout: () => api.post<void>('/api/auth/logout').then((r) => r.data),
  forgotPassword: (email: string) =>
    api.post<void>('/api/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (token: string, newPassword: string) =>
    api.post<void>('/api/auth/reset-password', { token, newPassword }).then((r) => r.data),
}

// Products
export const productsApi = {
  list: () => api.get<Product[]>('/api/products').then((r) => r.data),
  newest: (limit: number) =>
    api.get<Product[]>(`/api/products/newest/${limit}`).then((r) => r.data),
  get: (id: number) => api.get<Product>(`/api/products/${id}`).then((r) => r.data),
  create: (body: Partial<Product>) =>
    api.post<Product>('/api/products', body).then((r) => r.data),
  update: (id: number, body: Partial<Product>) =>
    api.put<Product>(`/api/products/${id}`, body).then((r) => r.data),
  remove: (id: number) => api.delete<void>(`/api/products/${id}`).then((r) => r.data),
  uploadImages: (id: number, files: File[]) => {
    const fd = new FormData()
    files.forEach((f) => fd.append('files', f))
    return api
      .post<Product>(`/api/products/${id}/images`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
  deleteImage: (id: number, imageUrl: string) =>
    api
      .delete<Product>(`/api/products/${id}/images`, { data: { imageUrl } })
      .then((r) => r.data),
}

// Variants
export const variantsApi = {
  list: (productId: number) =>
    api.get<ProductVariant[]>(`/api/products/${productId}/variants`).then((r) => r.data),
  add: (productId: number, body: ProductVariantRequest) =>
    api.post<ProductVariant>(`/api/products/${productId}/variants`, body).then((r) => r.data),
  update: (productId: number, variantId: number, body: ProductVariantRequest) =>
    api.put<ProductVariant>(`/api/products/${productId}/variants/${variantId}`, body).then((r) => r.data),
  updateStock: (productId: number, variantId: number, stockQuantity: number) =>
    api.patch<ProductVariant>(`/api/products/${productId}/variants/${variantId}/stock`, { stockQuantity }).then((r) => r.data),
  remove: (productId: number, variantId: number) =>
    api.delete<void>(`/api/products/${productId}/variants/${variantId}`).then((r) => r.data),
}

// Categories
export const categoriesApi = {
  list: () => api.get<Category[]>('/api/categories').then((r) => r.data),
  create: (name: string) =>
    api.post<Category>('/api/categories', { name }).then((r) => r.data),
  remove: (id: number) => api.delete<void>(`/api/categories/${id}`).then((r) => r.data),
}

// Colors — note: Color.colorCode (not hexCode)
export const colorsApi = {
  list: () => api.get<Color[]>('/api/colors').then((r) => r.data),
  create: (name: string, colorCode: string) =>
    api.post<Color>('/api/colors', { name, colorCode }).then((r) => r.data),
  remove: (id: number) => api.delete<void>(`/api/colors/${id}`).then((r) => r.data),
}

// Account
export const accountApi = {
  profile: () => api.get<User>('/api/account/profile').then((r) => r.data),
  updateProfile: (body: Partial<User>) =>
    api.put<User>('/api/account/profile', body).then((r) => r.data),
  orders: () => api.get<Order[]>('/api/account/orders').then((r) => r.data),
  addresses: () => api.get<Address[]>('/api/account/addresses').then((r) => r.data),
  addAddress: (body: Omit<Address, 'id'>) =>
    api.post<Address>('/api/account/addresses', body).then((r) => r.data),
}

// Orders
export const ordersApi = {
  create: (body: CreateOrderRequest) =>
    api.post<Order>('/api/orders', body).then((r) => r.data),
  get: (id: number) => api.get<Order>(`/api/orders/${id}`).then((r) => r.data),
}

// Razorpay
export const razorpayApi = {
  createOrder: (body: RazorpayCreateOrderRequest) =>
    api.post<RazorpayCreateOrderResponse>('/api/razorpay/create-order', body).then((r) => r.data),
  verify: (body: RazorpayVerifyRequest) =>
    api.post<Order>('/api/razorpay/verify', body).then((r) => r.data),
}

// Admin
export const adminApi = {
  products: () => api.get<Product[]>('/api/admin/products').then((r) => r.data),
  orders: () => api.get<Order[]>('/api/admin/orders').then((r) => r.data),
  updateOrderStatus: (id: number, status: string) =>
    api.patch<Order>(`/api/admin/orders/${id}/status`, { status }).then((r) => r.data),
}

// Inquiry
export const inquiryApi = {
  submit: (body: { name: string; email: string; message: string }) =>
    api.post<void>('/api/inquiry', body).then((r) => r.data),
}
