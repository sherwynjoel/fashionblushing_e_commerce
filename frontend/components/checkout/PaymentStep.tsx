'use client'

import { useState } from 'react'
import Script from 'next/script'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { useCartStore, selectCartTotal } from '@/store/cart'
import { useAuthStore } from '@/store/auth'
import { useCreateOrder, useRazorpayCreateOrder, useVerifyPayment } from '@/lib/queries'
import type { Address, PaymentMethod } from '@/lib/types'
import { SHIPPING_FEE } from './OrderSummary'

interface Props {
  shippingAddress: Address
  onBack: () => void
}

export function PaymentStep({ shippingAddress, onBack }: Props) {
  const router = useRouter()
  const items = useCartStore((s) => s.items)
  const subtotal = useCartStore(selectCartTotal)
  const clearCart = useCartStore((s) => s.clearCart)
  const user = useAuthStore((s) => s.user)
  const [method, setMethod] = useState<PaymentMethod>('RAZORPAY')
  const [scriptReady, setScriptReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createOrder = useCreateOrder()
  const createRzp = useRazorpayCreateOrder()
  const verify = useVerifyPayment()

  async function placeCodOrder() {
    setBusy(true)
    setError(null)
    try {
      const order = await createOrder.mutateAsync({
        addressId: shippingAddress.id,
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.qty, price: i.price })),
        paymentMethod: 'COD',
      })
      clearCart()
      router.push(`/orders/${order.id}`)
    } catch {
      setError('Could not place order. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  async function placeRazorpayOrder() {
    if (!scriptReady || typeof window === 'undefined' || !window.Razorpay) {
      setError('Payment library not ready yet. Please retry in a moment.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const order = await createOrder.mutateAsync({
        addressId: shippingAddress.id,
        items: items.map((i) => ({ variantId: i.variantId, quantity: i.qty, price: i.price })),
        paymentMethod: 'RAZORPAY',
      })

      const rzp = await createRzp.mutateAsync({ orderId: order.id })

      const checkout = new window.Razorpay({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
        amount: rzp.amount,
        currency: rzp.currency,
        name: 'Fashion Blush',
        description: `Order #${order.id}`,
        order_id: rzp.razorpayOrderId,
        prefill: {
          name: user ? `${user.firstName} ${user.lastName}` : `${shippingAddress.firstName} ${shippingAddress.lastName}`,
          email: user?.email,
          contact: shippingAddress.phoneNumber,
        },
        theme: { color: '#FFDCDC' },
        handler: async (response) => {
          try {
            await verify.mutateAsync({
              orderId: order.id,
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            })
            clearCart()
            router.push(`/orders/${order.id}`)
          } catch {
            setError('Payment verification failed. Please contact support.')
            setBusy(false)
          }
        },
        modal: {
          ondismiss: () => setBusy(false),
        },
      })
      checkout.open()
    } catch {
      setError('Could not start payment. Please try again.')
      setBusy(false)
    }
  }

  const total = subtotal + (subtotal > 0 ? SHIPPING_FEE : 0)

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
        onReady={() => setScriptReady(true)}
        onLoad={() => setScriptReady(true)}
      />
      <div className="space-y-4">
        <h2 className="font-serif text-xl text-brand-dark">Payment</h2>

        <fieldset className="space-y-2">
          <legend className="sr-only">Payment method</legend>
          <Label className="flex items-start gap-3 bg-white border border-brand-peach rounded-lg p-4 cursor-pointer">
            <input
              type="radio"
              checked={method === 'RAZORPAY'}
              onChange={() => setMethod('RAZORPAY')}
              className="mt-1"
            />
            <div>
              <span className="font-medium text-brand-dark">Pay online (Razorpay)</span>
              <p className="text-sm text-brand-dark/70">Cards, UPI, net banking, wallets.</p>
            </div>
          </Label>
          <Label className="flex items-start gap-3 bg-white border border-brand-peach rounded-lg p-4 cursor-pointer">
            <input
              type="radio"
              checked={method === 'COD'}
              onChange={() => setMethod('COD')}
              className="mt-1"
            />
            <div>
              <span className="font-medium text-brand-dark">Cash on delivery</span>
              <p className="text-sm text-brand-dark/70">Pay when your order arrives.</p>
            </div>
          </Label>
        </fieldset>

        {error && <p className="text-destructive text-sm">{error}</p>}

        <div className="flex items-center gap-3 pt-2">
          <Button variant="outline" onClick={onBack} disabled={busy}>
            Back
          </Button>
          <Button
            onClick={method === 'COD' ? placeCodOrder : placeRazorpayOrder}
            disabled={busy || items.length === 0}
            className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90 disabled:opacity-50"
          >
            {busy
              ? 'Processing…'
              : method === 'COD'
                ? `Place order — ${new Intl.NumberFormat('en-IN').format(total)} ₹`
                : `Pay ₹${new Intl.NumberFormat('en-IN').format(total)}`}
          </Button>
        </div>
      </div>
    </>
  )
}
