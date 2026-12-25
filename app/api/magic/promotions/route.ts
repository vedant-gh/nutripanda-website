import { NextResponse } from 'next/server'
import { findMagicOrder, listPromotions } from '@/lib/razorpay/magic'
import { readMagicRequest } from '@/lib/razorpay/magic-http'

export const runtime = 'nodejs'

/** Called by Razorpay Magic Checkout to list the coupons shown to the shopper. */
export async function POST(request: Request) {
  const body = await readMagicRequest(request, 'MAGIC_PROMOTIONS_SECRET')
  if (!body) return NextResponse.json({ promotions: [] }, { status: 400 })
  try {
    const order = await findMagicOrder({ receipt: body.order_id, razorpayOrderId: body.razorpay_order_id })
    return NextResponse.json({ promotions: await listPromotions(order) })
  } catch (error) {
    console.error('Magic promotions error:', error)
    return NextResponse.json({ promotions: [] })
  }
}
