'use client'

import { cn } from '@/lib/utils'
import { SIZE_OPTIONS } from '@/lib/types'
import type { Color, ProductVariant, Size } from '@/lib/types'

interface Props {
  variants: ProductVariant[]
  selectedColorId: number | null
  selectedSize: Size | null
  onSelectColor: (colorId: number) => void
  onSelectSize: (size: Size) => void
}

export function VariantSelector({
  variants,
  selectedColorId,
  selectedSize,
  onSelectColor,
  onSelectSize,
}: Props) {
  const colorMap = new Map<number, Color>()
  for (const v of variants) if (!colorMap.has(v.color.id)) colorMap.set(v.color.id, v.color)
  const colors = Array.from(colorMap.values())

  const stockFor = (colorId: number, size: Size) =>
    variants.find((v) => v.color.id === colorId && v.size === size)?.stockQuantity ?? 0

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-brand-dark mb-2">
          Colour:{' '}
          <span className="font-normal">
            {colors.find((c) => c.id === selectedColorId)?.name ?? '—'}
          </span>
        </p>
        <div className="flex gap-3">
          {colors.map((c) => (
            <button
              key={c.id}
              aria-label={`Select colour ${c.name}`}
              onClick={() => onSelectColor(c.id)}
              className={cn(
                'h-10 w-10 rounded-full border-2 transition',
                selectedColorId === c.id
                  ? 'border-brand-pink ring-2 ring-brand-pink ring-offset-2'
                  : 'border-brand-peach'
              )}
              style={{ backgroundColor: c.colorCode }}
            />
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-brand-dark mb-2">
          Size: <span className="font-normal">{selectedSize ?? '—'}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => {
            const stock = selectedColorId !== null ? stockFor(selectedColorId, s) : 0
            const exists = variants.some((v) => v.size === s)
            const disabled = !exists || (selectedColorId !== null && stock === 0)
            return (
              <button
                key={s}
                disabled={disabled}
                aria-label={`Size ${s}${disabled ? ' unavailable' : ''}`}
                onClick={() => onSelectSize(s)}
                className={cn(
                  'h-10 min-w-[3rem] px-3 rounded border text-sm font-medium',
                  disabled &&
                    'line-through text-brand-dark/40 border-brand-peach/50 cursor-not-allowed',
                  !disabled &&
                    selectedSize === s &&
                    'bg-brand-pink border-brand-dark text-brand-dark',
                  !disabled &&
                    selectedSize !== s &&
                    'bg-white border-brand-peach text-brand-dark hover:bg-brand-peach'
                )}
              >
                {s}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
