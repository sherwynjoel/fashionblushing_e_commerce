import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  accountApi,
  adminApi,
  authApi,
  categoriesApi,
  colorsApi,
  inquiryApi,
  ordersApi,
  productsApi,
  razorpayApi,
  variantsApi,
} from './api'
import type {
  CreateOrderRequest,
  LoginRequest,
  ProductVariantRequest,
  RazorpayCreateOrderRequest,
  RazorpayVerifyRequest,
  RegisterRequest,
} from './types'

export const queryKeys = {
  products: ['products'] as const,
  product: (id: number) => ['products', id] as const,
  newest: (limit: number) => ['products', 'newest', limit] as const,
  variants: (productId: number) => ['products', productId, 'variants'] as const,
  categories: ['categories'] as const,
  colors: ['colors'] as const,
  myProfile: ['account', 'profile'] as const,
  myOrders: ['account', 'orders'] as const,
  myAddresses: ['account', 'addresses'] as const,
  order: (id: number) => ['orders', id] as const,
  adminProducts: ['admin', 'products'] as const,
  adminOrders: ['admin', 'orders'] as const,
}

export const useProducts = () =>
  useQuery({ queryKey: queryKeys.products, queryFn: productsApi.list })

export const useProduct = (id: number) =>
  useQuery({
    queryKey: queryKeys.product(id),
    queryFn: () => productsApi.get(id),
    enabled: Number.isFinite(id),
  })

export const useNewestProducts = (limit: number) =>
  useQuery({
    queryKey: queryKeys.newest(limit),
    queryFn: () => productsApi.newest(limit),
  })

export const useCategories = () =>
  useQuery({ queryKey: queryKeys.categories, queryFn: categoriesApi.list })

export const useColors = () =>
  useQuery({ queryKey: queryKeys.colors, queryFn: colorsApi.list })

export const useVariants = (productId: number) =>
  useQuery({
    queryKey: queryKeys.variants(productId),
    queryFn: () => variantsApi.list(productId),
    enabled: Number.isFinite(productId),
  })

export const useLogin = () =>
  useMutation({ mutationFn: (body: LoginRequest) => authApi.login(body) })

export const useRegister = () =>
  useMutation({ mutationFn: (body: RegisterRequest) => authApi.register(body) })

export const useForgotPassword = () =>
  useMutation({ mutationFn: (email: string) => authApi.forgotPassword(email) })

export const useMyProfile = () =>
  useQuery({ queryKey: queryKeys.myProfile, queryFn: accountApi.profile })

export const useMyOrders = () =>
  useQuery({ queryKey: queryKeys.myOrders, queryFn: accountApi.orders })

export const useMyAddresses = () =>
  useQuery({ queryKey: queryKeys.myAddresses, queryFn: accountApi.addresses })

export const useAddAddress = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: accountApi.addAddress,
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.myAddresses }),
  })
}

export const useCreateOrder = () =>
  useMutation({ mutationFn: (body: CreateOrderRequest) => ordersApi.create(body) })

export const useOrder = (id: number) =>
  useQuery({
    queryKey: queryKeys.order(id),
    queryFn: () => ordersApi.get(id),
    enabled: Number.isFinite(id),
  })

export const useRazorpayCreateOrder = () =>
  useMutation({
    mutationFn: (body: RazorpayCreateOrderRequest) => razorpayApi.createOrder(body),
  })

export const useVerifyPayment = () =>
  useMutation({
    mutationFn: (body: RazorpayVerifyRequest) => razorpayApi.verify(body),
  })

export const useAdminProducts = () =>
  useQuery({ queryKey: queryKeys.adminProducts, queryFn: adminApi.products })

export const useAdminOrders = () =>
  useQuery({ queryKey: queryKeys.adminOrders, queryFn: adminApi.orders })

export const useAdminUpdateOrderStatus = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      adminApi.updateOrderStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.adminOrders }),
  })
}

export const useAddVariant = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, body }: { productId: number; body: ProductVariantRequest }) =>
      variantsApi.add(productId, body),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.variants(vars.productId) })
      qc.invalidateQueries({ queryKey: queryKeys.product(vars.productId) })
    },
  })
}

export const useRemoveVariant = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, variantId }: { productId: number; variantId: number }) =>
      variantsApi.remove(productId, variantId),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.variants(vars.productId) })
      qc.invalidateQueries({ queryKey: queryKeys.product(vars.productId) })
    },
  })
}

export const useUpdateVariantStock = () => {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      productId,
      variantId,
      stockQuantity,
    }: {
      productId: number
      variantId: number
      stockQuantity: number
    }) => variantsApi.updateStock(productId, variantId, stockQuantity),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.variants(vars.productId) })
    },
  })
}

export const useSubmitInquiry = () =>
  useMutation({ mutationFn: inquiryApi.submit })
