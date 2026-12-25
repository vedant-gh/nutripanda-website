'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import { trackPaymentFailed, trackPaymentInitiated } from '@/lib/posthog/events'

const CONFIRMATION_SESSION_KEY = 'nutripanda-order-confirmation'

interface MagicResponse {
  razorpay_payment_id?: string
  razorpay_order_id?: string
  razorpay_signature?: string
}

type MagicRazorpay = new (options: Record<string, unknown>) => {
  open: () => void
  on: (event: string, callback: (response: unknown) => void) => void
}

export const MAGIC_CHECKOUT_ENABLED = process.env.NEXT_PUBLIC_MAGIC_CHECKOUT === '1'

/**
 * One-tap checkout through Razorpay Magic Checkout: saved addresses, coupons,
 * UPI/cards and cash on delivery all happen inside Razorpay's sheet.
 */
export default function MagicCheckoutButton({
  items,
  couponCode,
  ready,
}: {
  items: Array<{ productId: string; quantity: number }>
  couponCode?: string
  ready: boolean
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  async function finish(response: MagicResponse) {
    try {
      const res = await fetch('/api/magic/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(response),
      })
      const data = await res.json().catch(() => ({})) as Record<string, unknown>
      if (!res.ok || typeof data.order_id !== 'string' || typeof data.confirmation_token !== 'string') {
        throw new Error(typeof data.error === 'string' ? data.error : 'We could not confirm your order here. We will reach you on WhatsApp shortly.')
      }
      sessionStorage.setItem(
        CONFIRMATION_SESSION_KEY,
        JSON.stringify({ orderId: data.order_id, token: data.confirmation_token })
      )
      router.push('/order-confirmation')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong', { duration: 8000 })
      setBusy(false)
    }
  }

  async function start() {
    const Razorpay = (window as unknown as { Razorpay?: MagicRazorpay }).Razorpay
    if (!ready || !Razorpay) {
      toast.error('Secure checkout is still loading. Please try again in a moment.')
      return
    }
    setBusy(true)
    try {
      const res = await fetch('/api/magic/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items }),
      })
      const data = await res.json().catch(() => ({})) as Record<string, unknown>
      if (!res.ok || typeof data.razorpay_order_id !== 'string' || typeof data.key_id !== 'string') {
        throw new Error(typeof data.error === 'string' ? data.error : 'Could not start checkout')
      }
      if (typeof data.amount === 'number') trackPaymentInitiated(data.amount)

      const rzp = new Razorpay({
        key: data.key_id,
        one_click_checkout: true,
        name: 'NutriPanda',
        order_id: data.razorpay_order_id,
        show_coupons: true,
        prefill: couponCode ? { coupon_code: couponCode } : {},
        theme: { color: '#12BC00' },
        handler: (response: MagicResponse) => void finish(response),
        modal: { ondismiss: () => setBusy(false) },
      })
      rzp.on('payment.failed', (response) => {
        const reason = (response as { error?: { description?: string } })?.error?.description
        trackPaymentFailed(reason)
      })
      rzp.open()
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Something went wrong')
      setBusy(false)
    }
  }

  return (
    <div className="rounded-lg border-[1.5px] border-[#121212] bg-white p-5 sm:p-6">
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#121212] px-6 text-sm font-bold uppercase tracking-[0.06em] text-[#c8f25a] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {busy ? 'Opening checkout…' : 'Checkout in one tap'}
      </button>
      <p className="mt-3 text-center text-xs text-[#555] sm:text-sm">
        Saved address, UPI, cards or cash on delivery. Coupons apply inside.
      </p>
    </div>
  )
}
