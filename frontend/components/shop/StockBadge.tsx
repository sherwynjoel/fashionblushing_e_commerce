import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

export function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) {
    return <Badge variant="destructive">Out of stock</Badge>
  }
  if (stock <= 5) {
    return (
      <Badge className={cn('bg-brand-apricot text-brand-dark')}>
        Low stock — only {stock} left
      </Badge>
    )
  }
  return <Badge className="bg-brand-pink text-brand-dark">In stock</Badge>
}
