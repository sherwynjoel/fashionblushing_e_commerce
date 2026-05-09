'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useForgotPassword } from '@/lib/queries'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const forgot = useForgotPassword()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    await forgot.mutateAsync(email)
    setSent(true)
  }

  if (sent) {
    return (
      <>
        <h1 className="font-serif text-2xl text-brand-dark mb-4 text-center">Check your email</h1>
        <p className="text-brand-dark/80 text-center text-sm">
          If an account exists for <strong>{email}</strong>, a reset link is on its way.
        </p>
        <p className="mt-6 text-sm text-center">
          <Link href="/login" className="text-brand-dark hover:underline">
            Back to sign in
          </Link>
        </p>
      </>
    )
  }

  return (
    <>
      <h1 className="font-serif text-2xl text-brand-dark mb-6 text-center">Reset password</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <Button type="submit" disabled={forgot.isPending} className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {forgot.isPending ? 'Sending…' : 'Send reset link'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-center">
        <Link href="/login" className="text-brand-dark hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  )
}
