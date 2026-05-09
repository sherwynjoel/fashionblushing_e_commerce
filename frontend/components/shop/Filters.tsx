'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { SIZE_OPTIONS } from '@/lib/types'
import type { Category, Color, Size } from '@/lib/types'

interface Props {
  categories: Category[]
  colors: Color[]
}

export function Filters({ categories, colors }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const update = useCallback(
    (key: string, value: string | null) => {
      const next = new URLSearchParams(params.toString())
      if (value === null || value === '') next.delete(key)
      else next.set(key, value)
      router.push(`${pathname}?${next.toString()}`, { scroll: false })
    },
    [params, pathname, router]
  )

  const activeCategory = params.get('category')
  const activeSize = params.get('size') as Size | null
  const activeColor = params.get('color')

  return (
    <aside className="space-y-6">
      <div>
        <h3 className="font-medium text-brand-dark mb-3">Category</h3>
        <ul className="space-y-1 text-sm">
          <li>
            <button
              onClick={() => update('category', null)}
              className={cn(
                'block py-1 hover:underline',
                !activeCategory && 'font-semibold underline'
              )}
            >
              All
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                onClick={() => update('category', c.name)}
                className={cn(
                  'block py-1 hover:underline',
                  activeCategory === c.name && 'font-semibold underline'
                )}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-medium text-brand-dark mb-3">Size</h3>
        <div className="flex flex-wrap gap-2">
          {SIZE_OPTIONS.map((s) => (
            <button
              key={s}
              onClick={() => update('size', activeSize === s ? null : s)}
              className={cn(
                'px-3 py-1 rounded-full border text-sm border-brand-peach',
                activeSize === s
                  ? 'bg-brand-pink text-brand-dark'
                  : 'bg-white text-brand-dark hover:bg-brand-peach'
              )}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-medium text-brand-dark mb-3">Colour</h3>
        <div className="flex flex-wrap gap-2">
          {colors.map((c) => (
            <button
              key={c.id}
              aria-label={c.name}
              title={c.name}
              onClick={() => update('color', activeColor === c.name ? null : c.name)}
              className={cn(
                'h-7 w-7 rounded-full border-2',
                activeColor === c.name ? 'border-brand-dark' : 'border-brand-peach'
              )}
              style={{ backgroundColor: c.colorCode }}
            />
          ))}
        </div>
      </div>

      <Button
        variant="outline"
        onClick={() => router.push(pathname, { scroll: false })}
        className="w-full"
      >
        Clear filters
      </Button>
    </aside>
  )
}
