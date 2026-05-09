'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'
import { useMyAddresses } from '@/lib/queries'
import { AddressForm } from './AddressForm'
import type { Address } from '@/lib/types'

interface Props {
  selected: Address | null
  onSelect: (a: Address) => void
  onContinue: () => void
}

export function AddressStep({ selected, onSelect, onContinue }: Props) {
  const { data, isLoading } = useMyAddresses()
  const [adding, setAdding] = useState(false)

  if (isLoading) return <Skeleton className="h-40 w-full" />

  const addresses = data ?? []

  return (
    <div className="space-y-4">
      <h2 className="font-serif text-xl text-brand-dark">Shipping address</h2>

      {addresses.length === 0 && !adding && (
        <p className="text-brand-dark/70 text-sm">Add your first address to continue.</p>
      )}

      <ul className="space-y-2">
        {addresses.map((a) => (
          <li key={a.id}>
            <button
              onClick={() => onSelect(a)}
              className={cn(
                'w-full text-left bg-white border rounded-lg p-4',
                selected?.id === a.id ? 'border-brand-dark ring-2 ring-brand-pink' : 'border-brand-peach'
              )}
            >
              <p className="font-medium text-brand-dark">{a.firstName} {a.lastName}</p>
              <p className="text-sm text-brand-dark/80">
                {a.street}, {a.city}, {a.state} {a.zipCode}
              </p>
              <p className="text-sm text-brand-dark/70">{a.phoneNumber}</p>
            </button>
          </li>
        ))}
      </ul>

      {adding ? (
        <AddressForm
          onCreated={(addr) => {
            onSelect(addr)
            setAdding(false)
          }}
          onCancel={() => setAdding(false)}
        />
      ) : (
        <Button variant="outline" onClick={() => setAdding(true)}>
          + Add new address
        </Button>
      )}

      <div className="pt-2">
        <Button
          disabled={!selected}
          onClick={onContinue}
          className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90 disabled:opacity-50"
        >
          Continue to payment
        </Button>
      </div>
    </div>
  )
}
