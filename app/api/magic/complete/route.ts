import { NextResponse } from 'next/server'
import { completeMagicOrder, MagicCompletionError } from '@/lib/razorpay/magic'
import { RazorpayPaymentStateError } from '@/lib/razorpay/payment-state'
import { CheckoutValidationError, readCheckoutJson } from '@/lib/orders/checkout-validation'
import { createOrderAccessToken, hasOrderAccessSecret } from '@/lib/orders/access-token'
import { metaContextFromRequest } from '@/lib/meta/capi'

export const runtime = 'nodejs'

const ORDER_PATTERN = /^order_[A-Za-z0-9]{8,64}$/
const PAYMENT_PATTERN = /^pay_[A-Za-z0-9]{8,64}$/
const SIGNATURE_PATTERN = /^[a-f0-9]{64}$/i

/** The browser calls this after Magic Checkout succeeds (prepaid or COD). */
export async function POST(request: Request) {
  try {
    if (!hasOrderAccessSecret()) throw new Error('ORDER_ACCESS_SECRET is not configured')
    const body = await readCheckoutJson(request) as Record<string, unknown>
    const razorpayOrderId = String(body?.razorpay_order_id ?? '')
    const paymentId = String(body?.razorpay_payment_id ?? '')
    const signature = String(body?.razorpay_signature ?? '')
    if (!ORDER_PATTERN.test(razorpayOrderId) || !PAYMENT_PATTERN.test(paymentId) || !SIGNATURE_PATTERN.test(signature)) {
      return NextResponse.json({ error: 'Invalid payment details' }, { status: 400 })
    }

    const result = await completeMagicOrder({
      razorpayOrderId,
      paymentId,
      signature,
      meta: metaContextFromRequest(request),
    })
    return NextResponse.json({
      success: true,
      order_id: result.order.id,
      order_number: result.order.order_number,
      confirmation_token: createOrderAccessToken(result.order.id),
      payment_method: result.paymentMethod,
      payment_review_required: result.requiresRefund,
    })
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      return NextResponse.json({ error: error.message }, { status: 400 })
    }
    if (error instanceof MagicCompletionError) {
      return NextResponse.json({ error: error.message }, { status: error.status })
    }
    if (error instanceof RazorpayPaymentStateError) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }
    console.error('Magic complete error:', error)
    return NextResponse.json(
      { error: 'Your order is placed with Razorpay but we could not confirm it here. We will reach you on WhatsApp shortly.' },
      { status: 500 }
    )
  }
}
