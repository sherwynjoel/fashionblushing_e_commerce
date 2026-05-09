'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useCartStore } from '@/store/cart'
import { useAuthStore } from '@/store/auth'
import { AddressStep } from '@/components/checkout/AddressStep'
import { PaymentStep } from '@/components/checkout/PaymentStep'
import { OrderSummary } from '@/components/checkout/OrderSummary'
import { Button } from '@/components/ui/button'
import type { Address } from '@/lib/types'

export default function CheckoutPage() {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const isAuthenticated = useAuthStore((s) => s.accessToken !== null)
  const [step, setStep] = useState<'address' | 'payment'>('address')
  const [address, setAddress] = useState<Address | null>(null)

  useEffect(() => {
    if (!isAuthenticated) router.push('/login?next=/checkout')
  }, [isAuthenticated, router])

  if (!isAuthenticated) return null

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-serif text-3xl text-brand-dark mb-4">Your bag is empty</h1>
        <p className="text-brand-dark/70 mb-6">Add a few items before checking out.</p>
        <Link href="/products">
          <Button className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
            Continue shopping
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl text-brand-dark mb-2">Checkout</h1>
      <ol className="flex gap-4 text-sm mb-8 text-brand-dark/70">
        <li className={step === 'address' ? 'font-semibold text-brand-dark' : ''}>1. Address</li>
        <li>›</li>
        <li className={step === 'payment' ? 'font-semibold text-brand-dark' : ''}>2. Payment</li>
      </ol>
      <div className="grid lg:grid-cols-[1fr_360px] gap-12">
        <div>
          {step === 'address' ? (
            <AddressStep
              selected={address}
              onSelect={setAddress}
              onContinue={() => setStep('payment')}
            />
          ) : (
            address && <PaymentStep shippingAddress={address} onBack={() => setStep('address')} />
          )}
        </div>
        <OrderSummary />
      </div>
    </div>
  )
}
