'use client'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useAdminUpdateOrderStatus } from '@/lib/queries'
import type { OrderStatus } from '@/lib/types'

const OPTIONS: OrderStatus[] = ['PENDING', 'PAID', 'SHIPPED', 'CANCELLED', 'PAYMENT_FAILED']

export function OrderStatusSelect({
  orderId,
  status,
}: {
  orderId: number
  status: OrderStatus
}) {
  const update = useAdminUpdateOrderStatus()
  return (
    <Select
      value={status}
      onValueChange={(v) => { if (v) update.mutate({ id: orderId, status: v }) }}
      disabled={update.isPending}
    >
      <SelectTrigger className="h-8 w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {OPTIONS.map((s) => (
          <SelectItem key={s} value={s}>{s.replace('_', ' ')}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
