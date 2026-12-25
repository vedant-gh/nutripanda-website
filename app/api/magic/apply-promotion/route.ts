import { NextResponse } from 'next/server'
import { applyPromotion, findMagicOrder } from '@/lib/razorpay/magic'
import { readMagicRequest } from '@/lib/razorpay/magic-http'

export const runtime = 'nodejs'

/** Called by Razorpay Magic Checkout when the shopper applies a coupon code. */
export async function POST(request: Request) {
  const body = await readMagicRequest(request, 'MAGIC_PROMOTIONS_SECRET')
  if (!body) {
    return NextResponse.json(
      { failure_code: 'INVALID_PROMOTION', failure_reason: 'This coupon code is not valid' },
      { status: 400 }
    )
  }
  try {
    const order = await findMagicOrder({ receipt: body.order_id, razorpayOrderId: body.razorpay_order_id })
    const result = await applyPromotion(order, body.code)
    if (result.ok) return NextResponse.json({ promotion: result.promotion })
    return NextResponse.json(
      { failure_code: result.failure_code, failure_reason: result.failure_reason },
      { status: 400 }
    )
  } catch (error) {
    console.error('Magic apply-promotion error:', error)
    return NextResponse.json(
      { failure_code: 'INVALID_PROMOTION', failure_reason: 'We could not check this coupon. Please try again.' },
      { status: 400 }
    )
  }
}
