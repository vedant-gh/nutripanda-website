'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { validateEmail, validatePhone } from '@/lib/utils/validators'

// Same rule as the server: +91 / leading 0 allowed, 10-digit Indian mobile.
function isMobile(input: string): boolean {
  let d = input.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return validatePhone(d)
}

const INPUT =
  'w-full rounded-xl border border-[#121212]/40 bg-white px-4 py-3 text-sm text-[#121212] placeholder:text-[#666] focus:border-[#12BC00] focus:outline-none focus:ring-1 focus:ring-[#12BC00]'
const PRIMARY =
  'inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-6 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-all hover:bg-[#b5e43f] active:scale-[0.98] disabled:opacity-50 sm:text-base'
const SECONDARY =
  'inline-flex min-h-[48px] w-full items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-white px-6 py-3 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-colors hover:bg-[#121212] hover:text-[#c8f25a] disabled:opacity-50'

// Shown once the WhatsApp login template is approved in GetGabs/Meta.
const WHATSAPP_LOGIN = process.env.NEXT_PUBLIC_WHATSAPP_LOGIN === '1'

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden fill="#121212">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  )
}

type Step = 'enter' | 'code' | 'emailSent'

export default function LoginForm() {
  const router = useRouter()
  const [value, setValue] = useState('')
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState('')
  const [step, setStep] = useState<Step>('enter')
  const [loading, setLoading] = useState<'' | 'link' | 'otp' | 'verify'>('')

  const trimmed = value.trim()
  const byPhone = trimmed !== '' && !trimmed.includes('@')

  function check(): boolean {
    if (byPhone ? !isMobile(trimmed) : !validateEmail(trimmed)) {
      toast.error(byPhone ? 'Please enter a valid 10-digit mobile number' : 'Please enter a valid email')
      return false
    }
    return true
  }

  async function post(url: string, body: unknown) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
    const data = (await res.json().catch(() => ({}))) as { error?: string; challenge?: string }
    if (!res.ok) throw new Error(data.error || 'Something went wrong')
    return data
  }

  async function sendLink() {
    if (!check()) return
    setLoading('link')
    try {
      await post('/api/account/send-link', { email: trimmed })
      setStep('emailSent')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading('')
    }
  }

  async function sendOtp() {
    if (!check()) return
    setLoading('otp')
    try {
      const data = await post('/api/account/otp/send', { phone: trimmed })
      setChallenge(data.challenge ?? '')
      setCode('')
      setStep('code')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading('')
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault()
    if (!/^\d{6}$/.test(code)) {
      toast.error('Enter the 6-digit code from WhatsApp')
      return
    }
    setLoading('verify')
    try {
      await post('/api/account/otp/verify', { challenge, code })
      // The session cookie is set now; re-render the account page with orders.
      router.refresh()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
      setLoading('')
    }
  }

  if (step === 'emailSent') {
    return (
      <div className="mx-auto max-w-md rounded-lg border-[1.5px] border-[#121212] bg-white p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#c8f25a]">
          <svg viewBox="0 0 24 24" fill="none" stroke="#12BC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden>
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-10 5L2 7" />
          </svg>
        </div>
        <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">Check your email</h1>
        <p className="mt-2 text-sm text-[#555]">
          {byPhone ? (
            <>If we found orders for {trimmed}, we sent a sign-in link to the email you used at checkout.</>
          ) : (
            <>
              We sent a sign-in link to <span className="font-medium text-[#2b2b2b]">{trimmed}</span>.
            </>
          )}{' '}
          It expires in 15 minutes.
        </p>
        <button onClick={() => setStep('enter')} className="mt-5 min-h-[44px] text-sm font-medium text-[#555] transition-colors hover:text-[#121212]">
          Try a different email or number
        </button>
      </div>
    )
  }

  if (step === 'code') {
    return (
      <div className="mx-auto max-w-md">
        <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">Enter your code</h1>
        <p className="mt-3 text-sm text-[#555] sm:text-base">
          If {trimmed} has orders with us, we&apos;ve sent a 6&#8209;digit code to it on WhatsApp. It works for 10 minutes.
        </p>
        <form onSubmit={verifyOtp} className="mt-6 space-y-3">
          <label htmlFor="account-otp" className="sr-only">6-digit code</label>
          <input
            id="account-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="6-digit code"
            className={`${INPUT} text-center text-xl tracking-[0.3em] placeholder:text-base placeholder:tracking-normal`}
          />
          <button type="submit" disabled={loading !== ''} className={PRIMARY}>
            {loading === 'verify' ? 'Checking…' : 'Verify and see my orders'}
          </button>
        </form>
        <div className="mt-4 flex flex-col gap-2 text-center">
          <button onClick={sendOtp} disabled={loading !== ''} className="min-h-[44px] text-sm font-semibold text-[#121212] underline underline-offset-4 disabled:opacity-50">
            {loading === 'otp' ? 'Sending…' : 'Send a new code'}
          </button>
          <button onClick={sendLink} disabled={loading !== ''} className="min-h-[44px] text-sm font-medium text-[#555] hover:text-[#121212] disabled:opacity-50">
            No WhatsApp on this number? Email me a link instead
          </button>
          <button onClick={() => setStep('enter')} className="min-h-[44px] text-sm font-medium text-[#555] hover:text-[#121212]">
            Use a different number or email
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">Track your order</h1>
      <p className="mt-3 text-sm text-[#555] sm:text-base">
        Enter the mobile number or email you used at checkout to see where your order is right now, plus all your
        past orders. No password needed.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (byPhone && WHATSAPP_LOGIN) sendOtp()
          else sendLink()
        }}
        className="mt-6 space-y-3"
      >
        <label htmlFor="account-login" className="sr-only">Mobile number or email</label>
        <input
          id="account-login"
          type="text"
          inputMode={byPhone ? 'tel' : 'email'}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Mobile number or email"
          autoComplete="username"
          className={INPUT}
        />
        {byPhone && WHATSAPP_LOGIN ? (
          <>
            <button type="submit" disabled={loading !== ''} className={PRIMARY}>
              <WhatsAppIcon />
              {loading === 'otp' ? 'Sending…' : 'Get code on WhatsApp'}
            </button>
            <button type="button" onClick={sendLink} disabled={loading !== ''} className={SECONDARY}>
              {loading === 'link' ? 'Sending…' : 'Email me a link instead'}
            </button>
          </>
        ) : (
          <button type="submit" disabled={loading !== ''} className={PRIMARY}>
            {loading === 'link' ? 'Sending…' : 'Email me a sign-in link'}
          </button>
        )}
      </form>
    </div>
  )
}
