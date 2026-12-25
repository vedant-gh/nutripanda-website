'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { validateEmail } from '@/lib/utils/validators'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = email.trim()
    if (!validateEmail(value)) {
      toast.error('Please enter a valid email')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/account/send-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: value }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setSent(true)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <div className="mx-auto max-w-md rounded-lg border-[1.5px] border-[#121212] bg-white p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#c8f25a]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="#12BC00"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-10 5L2 7" />
          </svg>
        </div>
        <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">Check your email</h1>
        <p className="mt-2 text-sm text-[#555]">
          We sent a sign-in link to{' '}
          <span className="font-medium text-[#2b2b2b]">{email.trim()}</span>. It expires in 15 minutes.
        </p>
        <button
          onClick={() => setSent(false)}
          className="mt-5 text-sm font-medium text-[#555] transition-colors hover:text-[#121212]"
        >
          Use a different email
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">
        Track your order
      </h1>
      <p className="mt-3 text-sm text-[#555] sm:text-base">
        Enter the email you used at checkout. We&apos;ll send you a secure link to see where your order
        is right now, plus all your past orders. No password needed.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          autoComplete="email"
          className="w-full rounded-xl border border-[#121212]/40 bg-white px-4 py-3 text-sm text-[#121212] placeholder:text-[#666] focus:border-[#12BC00] focus:outline-none focus:ring-1 focus:ring-[#12BC00]"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-6 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-all hover:bg-[#b5e43f] active:scale-[0.98] disabled:opacity-50 sm:text-base"
        >
          {loading ? 'Sending…' : 'Email me a sign-in link'}
        </button>
      </form>
    </div>
  )
}
