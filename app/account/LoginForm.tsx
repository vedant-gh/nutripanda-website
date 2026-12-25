'use client'

import { useState } from 'react'
import toast from 'react-hot-toast'
import { validateEmail, validatePhone } from '@/lib/utils/validators'

// Same rule as the server: +91 / leading 0 allowed, 10-digit Indian mobile.
function isMobile(input: string): boolean {
  let d = input.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return validatePhone(d)
}

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const value = email.trim()
    const byPhone = !value.includes('@')
    if (byPhone ? !isMobile(value) : !validateEmail(value)) {
      toast.error(byPhone ? 'Please enter a valid 10-digit mobile number' : 'Please enter a valid email')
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
          {email.includes('@') ? (
            <>
              We sent a sign-in link to{' '}
              <span className="font-medium text-[#2b2b2b]">{email.trim()}</span>.
            </>
          ) : (
            <>If we found orders for {email.trim()}, we sent a sign-in link to the email you used at checkout.</>
          )}{' '}
          It expires in 15 minutes.
        </p>
        <button
          onClick={() => setSent(false)}
          className="mt-5 text-sm font-medium text-[#555] transition-colors hover:text-[#121212]"
        >
          Try a different email or number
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
        Enter the email or mobile number you used at checkout. We&apos;ll email you a secure link to see
        where your order is right now, plus all your past orders. No password needed.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-3">
        <label htmlFor="account-login" className="sr-only">Email or mobile number</label>
        <input
          id="account-login"
          type="text"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email or mobile number"
          autoComplete="username"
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
