'use client'

import { Suspense, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useLogin } from '@/lib/queries'
import { useAuthStore } from '@/store/auth'

function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get('next') || '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useLogin()
  const setAuth = useAuthStore((s) => s.setAuth)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    try {
      const res = await login.mutateAsync({ email, password })
      setAuth(res.user, res.accessToken)
      router.push(next)
    } catch {
      /* error rendered below */
    }
  }

  return (
    <>
      <h1 className="font-serif text-2xl text-brand-dark mb-6 text-center">Welcome back</h1>
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
        </div>
        {login.isError && (
          <p className="text-destructive text-sm">Invalid email or password.</p>
        )}
        <Button type="submit" disabled={login.isPending} className="w-full bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {login.isPending ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <div className="mt-6 text-sm text-center space-y-2">
        <Link href="/forgot-password" className="text-brand-dark hover:underline block">
          Forgot password?
        </Link>
        <span className="text-brand-dark/70">
          New here?{' '}
          <Link href="/register" className="text-brand-dark hover:underline font-medium">
            Create an account
          </Link>
        </span>
      </div>
    </>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading…</div>}>
      <LoginForm />
    </Suspense>
  )
}
