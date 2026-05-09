import { Badge } from '@/components/ui/badge'
import type { OrderStatus } from '@/lib/types'

const STYLES: Record<OrderStatus, string> = {
  PENDING: 'bg-brand-peach text-brand-dark',
  PAID: 'bg-brand-pink text-brand-dark',
  SHIPPED: 'bg-brand-apricot text-brand-dark',
  CANCELLED: 'bg-red-100 text-red-800',
  PAYMENT_FAILED: 'bg-red-100 text-red-800',
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <Badge className={STYLES[status]}>{status.replace('_', ' ')}</Badge>
}
