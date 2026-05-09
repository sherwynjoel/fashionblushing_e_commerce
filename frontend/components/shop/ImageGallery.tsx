'use client'

import Image from 'next/image'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { API_BASE_URL } from '@/lib/api'

function resolve(url: string): string {
  if (url.startsWith('http')) return url
  return `${API_BASE_URL}${url}`
}

export function ImageGallery({ images, name }: { images: string[]; name: string }) {
  const list = images.length > 0 ? images : ['/placeholder.png']
  const [active, setActive] = useState(0)

  return (
    <div className="grid grid-cols-[80px_1fr] gap-4">
      <div className="flex flex-col gap-3 max-h-[600px] overflow-y-auto">
        {list.map((img, i) => (
          <button
            key={img + i}
            onClick={() => setActive(i)}
            aria-label={`Show image ${i + 1}`}
            className={cn(
              'relative aspect-square rounded border-2 overflow-hidden',
              i === active ? 'border-brand-dark' : 'border-brand-peach'
            )}
          >
            <Image src={resolve(img)} alt="" fill sizes="80px" className="object-cover" />
          </button>
        ))}
      </div>
      <div className="relative aspect-[4/5] rounded-lg overflow-hidden bg-brand-peach">
        <Image
          src={resolve(list[active])}
          alt={name}
          fill
          sizes="(min-width:768px) 50vw, 100vw"
          className="object-cover"
          priority
        />
      </div>
    </div>
  )
}
