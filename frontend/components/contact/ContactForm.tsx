'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useSubmitInquiry } from '@/lib/queries'

export function ContactForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState(false)
  const submit = useSubmitInquiry()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    await submit.mutateAsync({ name, email, message })
    setDone(true)
    setName('')
    setEmail('')
    setMessage('')
  }

  if (done) {
    return (
      <div className="bg-brand-pink/40 border border-brand-pink rounded p-6 text-brand-dark">
        Thanks! We&apos;ll get back to you soon.
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1">
        <label htmlFor="name" className="text-sm font-medium text-brand-dark">Name</label>
        <input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full rounded border border-brand-peach px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink"
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="email" className="text-sm font-medium text-brand-dark">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full rounded border border-brand-peach px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink"
        />
      </div>
      <div className="space-y-1">
        <label htmlFor="message" className="text-sm font-medium text-brand-dark">Message</label>
        <textarea
          id="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="w-full rounded border border-brand-peach px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-pink resize-none"
        />
      </div>
      {submit.isError && (
        <p className="text-red-500 text-sm">Could not send. Please try again.</p>
      )}
      <Button
        type="submit"
        disabled={submit.isPending}
        className="bg-brand-dark text-brand-cream hover:bg-brand-dark/90"
      >
        {submit.isPending ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
