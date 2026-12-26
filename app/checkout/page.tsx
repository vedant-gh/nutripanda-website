'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Script from 'next/script'
import toast from 'react-hot-toast'
import { comboDiscount } from '@/lib/utils/combo'
import { useCartStore } from '@/lib/cart/store'
import { SHIPPING_COST, COD_FEE } from '@/lib/utils/constants'
import OrderSummary from '@/components/checkout/OrderSummary'
import CheckoutForm, { type CheckoutFormData } from '@/components/checkout/CheckoutForm'
import MagicCheckoutButton, { MAGIC_CHECKOUT_ENABLED } from '@/components/checkout/MagicCheckoutButton'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { trackCheckoutStarted, trackPaymentMethodSelected, trackPaymentInitiated, trackPaymentFailed, trackCouponApplied } from '@/lib/posthog/events'

const CONFIRMATION_SESSION_KEY = 'nutripanda-order-confirmation'
const CHECKOUT_ATTEMPT_STORAGE_KEY = 'nutripanda-checkout-attempt'
const CHECKOUT_ATTEMPT_MAX_AGE_MS = 24 * 60 * 60 * 1000

// Keeps an applied coupon while the shopper looks at another page in this tab.
const COUPON_SESSION_KEY = 'nutripanda-checkout-coupon'

function readStoredCoupon(): string {
  try {
    return sessionStorage.getItem(COUPON_SESSION_KEY) ?? ''
  } catch {
    return ''
  }
}

function storeCoupon(code: string) {
  try {
    if (code) sessionStorage.setItem(COUPON_SESSION_KEY, code)
    else sessionStorage.removeItem(COUPON_SESSION_KEY)
  } catch {
    // Without storage the coupon simply isn't remembered between pages.
  }
}

interface CheckoutAttempt {
  key: string
  createdAt: number
  paymentMethod: 'prepaid' | 'cod'
}

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance
  }
}

interface RazorpayOptions {
  key: string
  amount: number
  currency: string
  name: string
  description: string
  order_id: string
  handler: (response: RazorpayResponse) => void
  prefill: { name: string; email: string; contact: string }
  theme: { color: string }
  timeout?: number
  modal?: { ondismiss?: () => void }
}

interface RazorpayInstance {
  open: () => void
  on: (event: string, callback: () => void) => void
}

interface RazorpayResponse {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

interface CheckoutResponse {
  order_id?: unknown
  confirmation_token?: unknown
  razorpay_order_id?: unknown
  amount?: unknown
  currency?: unknown
  key_id?: unknown
  error?: unknown
  code?: unknown
  recovery_state?: unknown
}

function checkoutError(data: CheckoutResponse, fallback: string): string {
  return typeof data.error === 'string' && data.error.trim() ? data.error : fallback
}

function saveConfirmation(orderId: unknown, token: unknown) {
  if (typeof orderId !== 'string' || typeof token !== 'string' || !orderId || !token) {
    throw new Error(
      'The order was placed, but its secure confirmation could not be opened. Please contact support.'
    )
  }

  sessionStorage.setItem(
    CONFIRMATION_SESSION_KEY,
    JSON.stringify({ orderId, token })
  )
}

function readStoredCheckoutAttempt(): CheckoutAttempt | null {
  try {
    const value = JSON.parse(localStorage.getItem(CHECKOUT_ATTEMPT_STORAGE_KEY) ?? 'null') as unknown
    if (!value || typeof value !== 'object' || Array.isArray(value)) return null
    const attempt = value as Record<string, unknown>
    if (
      typeof attempt.key !== 'string'
      || typeof attempt.createdAt !== 'number'
      || !Number.isFinite(attempt.createdAt)
      || !['prepaid', 'cod'].includes(String(attempt.paymentMethod))
    ) {
      return null
    }
    if (
      attempt.createdAt > Date.now() + 5 * 60 * 1000
      || Date.now() - attempt.createdAt > CHECKOUT_ATTEMPT_MAX_AGE_MS
    ) {
      localStorage.removeItem(CHECKOUT_ATTEMPT_STORAGE_KEY)
      return null
    }
    return attempt as unknown as CheckoutAttempt
  } catch {
    return null
  }
}

function persistCheckoutAttempt(attempt: CheckoutAttempt): boolean {
  try {
    localStorage.setItem(CHECKOUT_ATTEMPT_STORAGE_KEY, JSON.stringify(attempt))
    const stored = readStoredCheckoutAttempt()
    return Boolean(
      stored
      && stored.key === attempt.key
      && stored.createdAt === attempt.createdAt
      && stored.paymentMethod === attempt.paymentMethod
    )
  } catch {
    return false
  }
}

function clearStoredCheckoutAttempt() {
  try {
    localStorage.removeItem(CHECKOUT_ATTEMPT_STORAGE_KEY)
  } catch {
    // The in-memory copy is cleared by the caller.
  }
}

function TrustStrip() {
  return (
    <div className="rounded-lg border-[1.5px] border-[#121212] bg-[#fff1cf] p-5 sm:p-6">
      <ul className="space-y-2.5 text-xs text-[#3d3d3d] sm:text-sm">
        {[
          'Arrives in 5–9 business days',
          'Free shipping on prepaid orders',
          'Damaged or wrong pack? Film the unboxing, tell us within 48 hours and we replace it',
          'Pay online via Razorpay, or cash on delivery',
        ].map((point) => (
          <li key={point} className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-4 w-4 shrink-0"
              stroke="#12BC00"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span>{point}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function CheckoutPage() {
  const router = useRouter()
  const { items, isHydrated, getSubtotal } = useCartStore()
  const [isLoading, setIsLoading] = useState(false)
  const [razorpayReady, setRazorpayReady] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState<'prepaid' | 'cod'>('prepaid')
  const [couponInput, setCouponInput] = useState('')
  const [couponCode, setCouponCode] = useState('')
  const [discount, setDiscount] = useState(0)
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponLoading, setCouponLoading] = useState(false)
  const [couponError, setCouponError] = useState('')
  const couponRequest = useRef(0)
  const checkoutAttempt = useRef<CheckoutAttempt | null>(null)
  const checkoutTracked = useRef(false)

  useEffect(() => {
    const storedAttempt = readStoredCheckoutAttempt()
    if (!storedAttempt) return
    checkoutAttempt.current = storedAttempt
    setPaymentMethod(storedAttempt.paymentMethod)
  }, [])

  // Redirect to products if cart is empty after hydration
  useEffect(() => {
    if (isHydrated && items.length === 0) {
      router.replace('/products')
    }
    if (isHydrated && items.length > 0 && !checkoutTracked.current) {
      checkoutTracked.current = true
      trackCheckoutStarted(items.reduce((sum, i) => sum + i.quantity, 0), getSubtotal())
    }
  }, [isHydrated, items, router, getSubtotal])

  // Checks a code against the current cart. Runs when the shopper applies one and
  // again whenever the cart changes, so a discount can never outlive its minimum.
  const checkCoupon = useCallback(async (rawCode: string, cartSubtotal: number, isRecheck: boolean) => {
    const code = rawCode.replace(/\s+/g, '').toUpperCase()
    if (!code) return
    const request = ++couponRequest.current
    setCouponLoading(true)
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, subtotal: cartSubtotal }),
      })
      const data = await res.json()
      if (request !== couponRequest.current) return

      if (data.valid) {
        setDiscount(data.discount)
        setCouponCode(data.code)
        setCouponApplied(true)
        setCouponInput('')
        setCouponError('')
        storeCoupon(data.code)
        if (!isRecheck) {
          toast.success(`Coupon applied! You saved ₹${(data.discount / 100).toFixed(0)}`)
          trackCouponApplied(data.discountPercent ?? 0)
        }
      } else {
        const reason = data.error || 'Invalid coupon code'
        setDiscount(0)
        setCouponCode('')
        setCouponApplied(false)
        storeCoupon('')
        setCouponError(isRecheck ? `${code} was removed. ${reason}.` : reason)
      }
    } catch {
      if (request !== couponRequest.current) return
      // Never keep showing a discount we could not confirm.
      setDiscount(0)
      setCouponCode('')
      setCouponApplied(false)
      setCouponError('We could not check that coupon. Please apply it again.')
    } finally {
      if (request === couponRequest.current) setCouponLoading(false)
    }
  }, [])

  const cartQuantity = isHydrated ? items.reduce((sum, i) => sum + i.quantity, 0) : 0
  const cartCombo = comboDiscount(cartQuantity)
  // Coupons are checked against the price after the combo saving.
  const cartSubtotal = isHydrated ? items.reduce((sum, i) => sum + i.price * i.quantity, 0) - cartCombo : 0
  useEffect(() => {
    if (cartSubtotal <= 0) return
    const saved = readStoredCoupon()
    if (!saved) return
    const timer = setTimeout(() => void checkCoupon(saved, cartSubtotal, true), 0)
    return () => clearTimeout(timer)
  }, [cartSubtotal, checkCoupon])

  function handleApplyCoupon() {
    void checkCoupon(couponInput, cartSubtotal, false)
  }

  function handleRemoveCoupon() {
    couponRequest.current++
    setCouponLoading(false)
    setDiscount(0)
    setCouponCode('')
    setCouponApplied(false)
    setCouponInput('')
    setCouponError('')
    storeCoupon('')
  }

  // Don't render until hydrated
  if (!isHydrated) {
    return (
      <>
        <Navbar />
        <main className="mx-auto min-h-[60vh] max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 w-48 rounded bg-gray-200" />
            <div className="h-64 rounded-lg bg-gray-100" />
          </div>
        </main>
        <Footer />
      </>
    )
  }

  // If cart is empty (before redirect fires), show nothing
  if (items.length === 0) return null

  const subtotal = getSubtotal()
  const codFee = paymentMethod === 'cod' ? COD_FEE : 0
  const combo = Math.min(cartCombo, subtotal)
  const total = subtotal + SHIPPING_COST + codFee - combo - discount

  async function handleCheckout(formData: CheckoutFormData) {
    if (couponLoading) {
      toast.error('Checking your coupon. Please try again in a moment.')
      return
    }
    if (paymentMethod === 'prepaid' && (!razorpayReady || !window.Razorpay)) {
      toast.error('Secure payment is still loading. Please try again in a moment.')
      return
    }

    setIsLoading(true)

    try {
      const checkoutPayload = {
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        customer: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          whatsappOptIn: formData.whatsappOptIn,
        },
        shippingAddress: {
          line1: formData.addressLine1.trim(),
          line2: formData.addressLine2.trim() || undefined,
          city: formData.city.trim(),
          state: formData.state,
          pincode: formData.pincode.trim(),
        },
        couponCode: couponCode || undefined,
      }
      // Reuse the durable key until the server proves the previous attempt is
      // terminal. Only the opaque key and non-sensitive bookkeeping are kept
      // locally; the server owns the canonical payload hash and comparison.
      const reusableAttempt = checkoutAttempt.current ?? readStoredCheckoutAttempt()
      if (reusableAttempt) {
        if (!persistCheckoutAttempt(reusableAttempt)) {
          throw new Error(
            'Checkout cannot start because this browser is blocking durable payment safety storage. Enable site storage or use another browser.'
          )
        }
        checkoutAttempt.current = reusableAttempt
      } else {
        const newAttempt: CheckoutAttempt = {
          key: `checkout_${crypto.randomUUID()}`,
          createdAt: Date.now(),
          paymentMethod,
        }
        if (!persistCheckoutAttempt(newAttempt)) {
          throw new Error(
            'Checkout cannot start because this browser is blocking durable payment safety storage. Enable site storage or use another browser.'
          )
        }
        checkoutAttempt.current = newAttempt
      }
      const idempotencyKey = checkoutAttempt.current.key

      // Cash on Delivery — no payment gateway; create the order directly.
      if (paymentMethod === 'cod') {
        const codRes = await fetch('/api/orders/cod', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify(checkoutPayload),
        })
        const data = await codRes.json().catch(() => ({})) as CheckoutResponse

        if (!codRes.ok) {
          if (
            data.code === 'checkout_not_payable'
            || data.code === 'checkout_refunded'
            || data.code === 'checkout_previous_terminal'
          ) {
            checkoutAttempt.current = null
            clearStoredCheckoutAttempt()
          }
          throw new Error(checkoutError(data, 'Failed to place order'))
        }

        saveConfirmation(data.order_id, data.confirmation_token)
        router.push('/order-confirmation')
        return
      }

      // 1. Create Razorpay order via our API
      const createRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify(checkoutPayload),
      })
      const createData = await createRes.json().catch(() => ({})) as CheckoutResponse

      if (!createRes.ok) {
        if (
          createData.code === 'checkout_refunded'
          || createData.code === 'checkout_previous_terminal'
        ) {
          checkoutAttempt.current = null
          clearStoredCheckoutAttempt()
        }
        throw new Error(checkoutError(createData, 'Failed to create order'))
      }

      // If payment finalization succeeded but the earlier browser response was
      // lost, the idempotency replay recovers the paid order instead of ever
      // opening a second Razorpay checkout.
      if (
        createData.recovery_state === 'paid'
        || createData.recovery_state === 'payment_review'
      ) {
        saveConfirmation(createData.order_id, createData.confirmation_token)
        router.push('/order-confirmation')
        return
      }

      const { razorpay_order_id, order_id, amount, currency, key_id } = createData
      if (
        typeof razorpay_order_id !== 'string' ||
        typeof order_id !== 'string' ||
        typeof amount !== 'number' ||
        !Number.isSafeInteger(amount) ||
        amount <= 0 ||
        currency !== 'INR' ||
        typeof key_id !== 'string' ||
        !key_id
      ) {
        throw new Error('Payment provider returned an invalid checkout session')
      }

      if (amount !== total) {
        toast('Your total was refreshed using current prices and availability.')
      }

      // 2. Open Razorpay checkout modal
      const options: RazorpayOptions = {
        key: key_id,
        amount,
        currency,
        name: 'NutriPanda',
        description: 'Order Payment',
        order_id: razorpay_order_id,
        handler: async (response: RazorpayResponse) => {
          // 3. Verify payment with our API
          try {
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                order_id,
              }),
            })
            const verifyData = await verifyRes.json().catch(() => ({})) as CheckoutResponse

            if (!verifyRes.ok) {
              throw new Error(checkoutError(verifyData, 'Payment verification failed'))
            }

            saveConfirmation(verifyData.order_id, verifyData.confirmation_token)
            router.push('/order-confirmation')
          } catch (error) {
            toast.error(
              error instanceof Error
                ? error.message
                : 'Payment verification failed. Please contact support.'
            )
            setIsLoading(false)
          }
        },
        prefill: {
          name: formData.name.trim(),
          email: formData.email.trim(),
          contact: formData.phone.trim(),
        },
        theme: { color: '#12BC00' },
        // UX guard only; the database independently rejects captures after the
        // 30-minute inventory reservation expires.
        timeout: 30 * 60,
        modal: {
          ondismiss: () => {
            setIsLoading(false)
          },
        },
      }

      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', () => {
        toast.error('Payment failed. Please try again.')
        trackPaymentFailed()
        setIsLoading(false)
      })
      trackPaymentInitiated(amount)
      rzp.open()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong')
      setIsLoading(false)
    }
  }

  return (
    <>
      <Script
        src={MAGIC_CHECKOUT_ENABLED
          ? 'https://checkout.razorpay.com/v1/magic-checkout.js'
          : 'https://checkout.razorpay.com/v1/checkout.js'}
        strategy="afterInteractive"
        onLoad={() => setRazorpayReady(true)}
        onReady={() => setRazorpayReady(true)}
        onError={() => setRazorpayReady(false)}
      />
      <Navbar />

      {/* Hero band */}
      <section className="bg-[#fff8e7] border-b-[1.5px] border-[#121212]">
        <div className="mx-auto max-w-[1280px] px-4 pt-5 pb-5 sm:px-6 sm:pt-14 sm:pb-12 lg:px-8">
          <nav className="mb-2 text-xs sm:mb-5 text-[#666] sm:text-sm">
            <Link href="/products" className="transition-colors hover:text-[#3d3d3d]">
              Products
            </Link>
            <span className="mx-2">/</span>
            <span className="text-[#2b2b2b]">Checkout</span>
          </nav>
          <h1 className="np-display text-[34px] sm:text-[60px] lg:text-[72px]">
            Checkout
          </h1>
          <p className="mt-1 max-w-xl text-sm sm:mt-3 text-[#555] sm:text-base">
            Arrives in 5–9 business days. Pay online or cash on delivery.
          </p>
        </div>
      </section>

      <main className="mx-auto min-h-[60vh] max-w-[1280px] px-4 py-5 sm:px-6 sm:py-14 lg:px-8">
        <div className="flex flex-col-reverse gap-4 sm:gap-8 lg:flex-row lg:items-start lg:gap-12">
          {/* Form — left on desktop, bottom on mobile */}
          <div className="flex-1 lg:max-w-[60%]">
            {MAGIC_CHECKOUT_ENABLED && (
              <>
                <MagicCheckoutButton
                  items={items.map((item) => ({ productId: item.productId, quantity: item.quantity }))}
                  subtotal={getSubtotal()}
                  couponCode={couponCode || undefined}
                />
                <p className="my-4 text-center text-xs font-semibold uppercase tracking-[0.08em] text-[#666]">
                  or fill in your details
                </p>
              </>
            )}
            <div className="rounded-lg border-[1.5px] border-[#121212] bg-white p-6 sm:p-8">
              <CheckoutForm
                onSubmit={handleCheckout}
                isLoading={isLoading}
                paymentMethod={paymentMethod}
                onPaymentMethodChange={(method) => {
                  setPaymentMethod(method)
                  trackPaymentMethodSelected(method)
                }}
                codFee={COD_FEE}
                total={total}
              />
            </div>
            <div className="mt-4 lg:hidden">
              <TrustStrip />
            </div>
          </div>

          {/* Order summary — right on desktop, top on mobile */}
          <div className="w-full lg:w-[40%]">
            <div className="lg:sticky lg:top-20 space-y-4">
              <OrderSummary
                items={items}
                subtotal={subtotal}
                comboDiscount={combo}
                discount={discount}
                couponCode={couponCode}
                codFee={codFee}
              />

              {/* Coupon code input */}
              <div className="rounded-lg border-[1.5px] border-[#121212] bg-white p-4 sm:p-6">
                <h3 className="mb-2 text-sm sm:mb-3 font-semibold text-[#121212]">Have a coupon?</h3>
                {couponApplied ? (
                  <div className="flex items-center justify-between rounded-xl border border-[#12BC00]/30 bg-[#c8f25a]/50 px-4 py-3">
                    <div>
                      <span className="text-sm font-semibold text-[#121212]">{couponCode}</span>
                      <span className="ml-2 text-xs font-medium text-[#15803D]">Applied</span>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="text-xs font-medium text-[#555] transition-colors hover:text-[#121212]"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter coupon code"
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase())
                          setCouponError('')
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            handleApplyCoupon()
                          }
                        }}
                        aria-label="Coupon code"
                        aria-describedby="coupon-message"
                        className="min-w-0 flex-1 rounded-full border border-[#121212]/40 bg-white px-4 py-2.5 text-sm text-[#121212] placeholder:text-[#666] focus:border-[#121212] focus:outline-none focus:ring-1 focus:ring-[#121212]"
                      />
                      <button
                        onClick={() => handleApplyCoupon()}
                        disabled={couponLoading || !couponInput.trim()}
                        className="min-h-[44px] shrink-0 rounded-full bg-[#121212] px-5 text-sm font-bold uppercase tracking-[0.06em] text-[#c8f25a] transition-opacity hover:opacity-90 disabled:opacity-50"
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                  </>
                )}
                <p id="coupon-message" role="status" className={couponError ? 'mt-2 text-[13px] font-semibold text-[#b91c1c]' : 'sr-only'}>
                  {couponError}
                </p>
              </div>

              <div className="hidden lg:block">
                <TrustStrip />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
