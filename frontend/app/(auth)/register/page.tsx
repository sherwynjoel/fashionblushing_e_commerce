'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRegister } from '@/lib/queries'
import { useAuthStore } from '@/store/auth'

export default function RegisterPage() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const register = useRegister()
  const setAuth = useAuthStore((s) => s.setAuth)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await register.mutateAsync({ firstName, lastName, email, password })
      setAuth(res.user, res.accessToken)
      router.push('/')
    } catch {
      /* error rendered below */
    }
  }

  return (
    <>
      <h1 className="font-serif text-2xl text-brand-dark mb-6 text-center">Create your account</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required autoComplete="given-name" />
          </div>
          <div>
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required autoComplete="family-name" />
          </div>
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password" />
          <p className="text-xs text-brand-dark/70 mt-1">At least 8 characters.</p>
        </div>
        {register.isError && (
          <p className="text-destructive text-sm">
            Could not create account. Email may already be registered.
          </p>
        )}
        <Button type="submit" disabled={register.isPending} className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {register.isPending ? 'Creating…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 text-sm text-center text-brand-dark/70">
        Already have an account?{' '}
        <Link href="/login" className="text-brand-dark hover:underline font-medium">
          Sign in
        </Link>
      </p>
    </>
  )
}
