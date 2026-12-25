import { NextResponse } from 'next/server'
import { consumeCheckoutRateLimit } from '@/lib/supabase/queries'
import {
  CheckoutValidationError,
  createRateLimitScope,
  getClientIp,
  readCheckoutJson,
} from '@/lib/orders/checkout-validation'
import { createMagicOrder } from '@/lib/razorpay/magic'
import { decodeMagicCart } from '@/lib/razorpay/magic-core'

export const runtime = 'nodejs'

/** Starts Razorpay Magic Checkout for the cart. Address, payment and COD happen inside Razorpay. */
export async function POST(request: Request) {
  if (process.env.NEXT_PUBLIC_MAGIC_CHECKOUT !== '1') {
    return NextResponse.json({ error: 'Fast checkout is not available' }, { status: 404 })
  }
  try {
    const body = await readCheckoutJson(request) as { items?: unknown }
    const rawItems = Array.isArray(body?.items) ? body.items : []
    const cart = decodeMagicCart(
      rawItems
        .map((item) => {
          const line = item as { productId?: unknown; quantity?: unknown }
          return `${String(line.productId)}:${String(line.quantity)}`
        })
        .join(',')
    )
    if (!cart) throw new CheckoutValidationError('Your cart is invalid. Please refresh and try again.')

    const allowed = await consumeCheckoutRateLimit({
      scope_key: createRateLimitScope('ip', getClientIp(request)),
      action: 'magic_order',
      limit: 30,
      window_seconds: 60 * 60,
    })
    if (!allowed) {
      return NextResponse.json(
        { error: 'Too many checkout attempts. Please try again later.' },
        { status: 429, headers: { 'Retry-After': '3600' } }
      )
    }

    const order = await createMagicOrder(cart)
    return NextResponse.json({
      razorpay_order_id: order.razorpayOrderId,
      amount: order.amount,
      currency: 'INR',
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    })
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    console.error('Magic create order error:', error)
    return NextResponse.json({ error: 'Could not start checkout. Please try again.' }, { status: 500 })
  }
}
