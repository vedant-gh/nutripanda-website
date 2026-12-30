'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { openMagicCheckout } from '@/lib/razorpay/magic-client'
import { getActiveExitOffer } from '@/lib/exit-offer-client'

export { MAGIC_CHECKOUT_ENABLED } from '@/lib/razorpay/magic-client'

/**
 * On /checkout, opens Razorpay Magic Checkout straight away, the same as the
 * cart's Checkout button. If the shopper closes it, they can reopen it here or
 * use the form below.
 */
export default function MagicCheckoutButton({
  items,
  subtotal,
  couponCode,
}: {
  items: Array<{ productId: string; quantity: number }>
  subtotal: number
  couponCode?: string
}) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const opened = useRef(false)

  async function start() {
    if (busy || items.length === 0) return
    setBusy(true)
    await openMagicCheckout({
      items,
      subtotal,
      couponCode: couponCode ?? getActiveExitOffer()?.code,
      navigate: (path) => router.push(path),
      onClose: () => setBusy(false),
    })
  }

  useEffect(() => {
    if (opened.current || items.length === 0) return
    opened.current = true
    void start()
    // Open once, when the cart first loads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length])

  return (
    <div className="rounded-lg border-[1.5px] border-[#121212] bg-white p-5 sm:p-6">
      <button
        type="button"
        onClick={() => void start()}
        disabled={busy}
        className="flex min-h-[52px] w-full items-center justify-center rounded-full bg-[#121212] px-6 text-sm font-bold uppercase tracking-[0.06em] text-[#c8f25a] transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {busy ? 'Opening checkout…' : 'Continue to checkout'}
      </button>
      <p className="mt-3 text-center text-xs text-[#555] sm:text-sm">
        Phone, address, UPI, cards or cash on delivery, all in one step.
      </p>
    </div>
  )
}
