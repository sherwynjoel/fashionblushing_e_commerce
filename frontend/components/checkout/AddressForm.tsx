'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAddAddress } from '@/lib/queries'
import type { Address } from '@/lib/types'

interface Props {
  onCreated: (a: Address) => void
  onCancel?: () => void
}

export function AddressForm({ onCreated, onCancel }: Props) {
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [street, setStreet] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [zipCode, setZipCode] = useState('')
  const add = useAddAddress()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const created = await add.mutateAsync({
      firstName,
      lastName,
      phoneNumber,
      street,
      city,
      state,
      zipCode,
      country: 'India',
      type: 'SHIPPING',
      isDefault: false,
    })
    onCreated(created)
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 bg-white border border-brand-peach rounded-lg p-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
        </div>
      </div>
      <div>
        <Label htmlFor="phoneNumber">Phone</Label>
        <Input id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required />
      </div>
      <div>
        <Label htmlFor="street">Street address</Label>
        <Input id="street" value={street} onChange={(e) => setStreet(e.target.value)} required />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <Label htmlFor="city">City</Label>
          <Input id="city" value={city} onChange={(e) => setCity(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="state">State</Label>
          <Input id="state" value={state} onChange={(e) => setState(e.target.value)} required />
        </div>
        <div>
          <Label htmlFor="zipCode">Pincode</Label>
          <Input id="zipCode" pattern="[0-9]{6}" value={zipCode} onChange={(e) => setZipCode(e.target.value)} required />
        </div>
      </div>
      <div className="flex items-center gap-2 pt-2">
        <Button type="submit" disabled={add.isPending} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {add.isPending ? 'Saving…' : 'Save address'}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
