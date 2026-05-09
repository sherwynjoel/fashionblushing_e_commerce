'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import { X, Upload } from 'lucide-react'
import { productsApi, API_BASE_URL } from '@/lib/api'
import type { Product } from '@/lib/types'

interface Props {
  product: Product
  onChange: (updated: Product) => void
}

function resolve(url: string) {
  return url.startsWith('http') ? url : `${API_BASE_URL}${url}`
}

export function ProductImageUploader({ product, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const images: string[] =
    product.productImages?.slice().sort((a, b) => a.displayOrder - b.displayOrder).map((p) => p.imageUrl) ??
    (product.imageUrl ? [product.imageUrl] : [])

  async function onUpload(files: FileList | null) {
    if (!files || files.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const updated = await productsApi.uploadImages(product.id, Array.from(files))
      onChange(updated)
    } catch {
      setError('Upload failed. Please try again.')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function onRemove(url: string) {
    setBusy(true)
    setError(null)
    try {
      const updated = await productsApi.deleteImage(product.id, url)
      onChange(updated)
    } catch {
      setError('Could not remove image.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <label className="block text-sm font-medium text-brand-dark mb-2">Images</label>
      <div className="grid grid-cols-3 gap-3">
        {images.map((url) => (
          <div key={url} className="relative group aspect-square rounded border border-brand-peach overflow-hidden">
            <Image src={resolve(url)} alt="" fill sizes="120px" className="object-cover" />
            <button
              type="button"
              onClick={() => onRemove(url)}
              disabled={busy}
              className="absolute top-1 right-1 bg-white/90 hover:bg-destructive hover:text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Remove image"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="aspect-square border-2 border-dashed border-brand-peach rounded flex flex-col items-center justify-center text-brand-dark/70 hover:border-brand-dark hover:text-brand-dark transition-colors"
        >
          <Upload className="h-5 w-5 mb-1" />
          <span className="text-xs">{busy ? 'Uploading…' : 'Add'}</span>
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => onUpload(e.target.files)}
      />
      {error && <p className="text-destructive text-sm mt-2">{error}</p>}
    </div>
  )
}
