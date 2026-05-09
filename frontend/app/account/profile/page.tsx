'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { useMyProfile } from '@/lib/queries'
import { accountApi } from '@/lib/api'
import { useAuthStore } from '@/store/auth'

export default function ProfilePage() {
  const router = useRouter()
  const { data, isLoading } = useMyProfile()
  const logout = useAuthStore((s) => s.logout)
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [saving, setSaving] = useState(false)
  const [savedOnce, setSavedOnce] = useState(false)

  useEffect(() => {
    if (data) {
      setFirstName(data.firstName)
      setLastName(data.lastName)
      setPhoneNumber(data.phoneNumber ?? '')
    }
  }, [data])

  async function onSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await accountApi.updateProfile({ firstName, lastName, phoneNumber })
      setSavedOnce(true)
      setTimeout(() => setSavedOnce(false), 2500)
    } finally {
      setSaving(false)
    }
  }

  async function onLogout() {
    try {
      await (await import('@/lib/api')).authApi.logout()
    } catch {
      /* even if backend fails, clear client state */
    }
    logout()
    router.push('/')
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-32" />
      </div>
    )
  }

  return (
    <form onSubmit={onSave} className="space-y-4 max-w-md">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={data?.email ?? ''} disabled />
      </div>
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
        <Input id="phoneNumber" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
      </div>
      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" disabled={saving} className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90">
          {saving ? 'Saving…' : savedOnce ? 'Saved ✓' : 'Save changes'}
        </Button>
        <Button type="button" variant="outline" onClick={onLogout}>
          Log out
        </Button>
      </div>
    </form>
  )
}
