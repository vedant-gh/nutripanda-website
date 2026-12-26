'use client'

import toast from 'react-hot-toast'
import { trackCheckoutStarted, trackPaymentFailed, trackPaymentInitiated } from '@/lib/posthog/events'

export const MAGIC_CHECKOUT_ENABLED = process.env.NEXT_PUBLIC_MAGIC_CHECKOUT === '1'

const SCRIPT_SRC = 'https://checkout.razorpay.com/v1/magic-checkout.js'
const CONFIRMATION_SESSION_KEY = 'nutripanda-order-confirmation'

type MagicRazorpay = new (options: Record<string, unknown>) => {
  open: () => void
  on: (event: string, callback: (response: unknown) => void) => void
}

interface MagicResponse {
  razorpay_payment_id?: string
  razorpay_order_id?: string
  razorpay_signature?: string
}

let scriptPromise: Promise<MagicRazorpay> | null = null

/** Loads Razorpay's Magic Checkout script once; safe to call early to warm it up. */
export function loadMagicScript(): Promise<MagicRazorpay> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'))
  const existing = (window as unknown as { Razorpay?: MagicRazorpay }).Razorpay
  if (existing && document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return Promise.resolve(existing)
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = SCRIPT_SRC
      script.async = true
      script.onload = () => {
        const loaded = (window as unknown as { Razorpay?: MagicRazorpay }).Razorpay
        if (loaded) resolve(loaded)
        else reject(new Error('Checkout failed to load'))
      }
      script.onerror = () => {
        scriptPromise = null
        reject(new Error('Checkout failed to load. Check your connection and try again.'))
      }
      document.head.appendChild(script)
    })
  }
  return scriptPromise
}

async function finish(response: MagicResponse, navigate: (path: string) => void) {
  const toastId = toast.loading('Confirming your order…')
  try {
    const res = await fetch('/api/magic/complete', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(response),
    })
    const data = await res.json().catch(() => ({})) as Record<string, unknown>
    if (!res.ok || typeof data.order_id !== 'string' || typeof data.confirmation_token !== 'string') {
      throw new Error(typeof data.error === 'string'
        ? data.error
        : 'We could not confirm your order here. We will reach you on WhatsApp shortly.')
    }
    sessionStorage.setItem(
      CONFIRMATION_SESSION_KEY,
      JSON.stringify({ orderId: data.order_id, token: data.confirmation_token })
    )
    toast.dismiss(toastId)
    navigate('/order-confirmation')
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Something went wrong', { id: toastId, duration: 8000 })
  }
}

/**
 * Opens Razorpay Magic Checkout for the cart in one step: phone, address,
 * coupons, UPI/cards and cash on delivery all happen inside Razorpay's sheet.
 * Returns false if it could not open (the caller can fall back to /checkout).
 */
export async function openMagicCheckout(options: {
  items: Array<{ productId: string; quantity: number }>
  subtotal: number
  couponCode?: string
  navigate: (path: string) => void
  onClose?: () => void
}): Promise<boolean> {
  try {
    trackCheckoutStarted(options.items.reduce((sum, item) => sum + item.quantity, 0), options.subtotal)
    const [Razorpay, res] = await Promise.all([
      loadMagicScript(),
      fetch('/api/magic/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: options.items }),
      }),
    ])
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
      prefill: options.couponCode ? { coupon_code: options.couponCode } : {},
      theme: { color: '#12BC00' },
      handler: (response: MagicResponse) => void finish(response, options.navigate),
      modal: { ondismiss: () => options.onClose?.() },
    })
    rzp.on('payment.failed', (response) => {
      trackPaymentFailed((response as { error?: { description?: string } })?.error?.description)
    })
    rzp.open()
    return true
  } catch (error) {
    toast.error(error instanceof Error ? error.message : 'Something went wrong')
    options.onClose?.()
    return false
  }
}
