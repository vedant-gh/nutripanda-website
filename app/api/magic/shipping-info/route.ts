import { NextResponse } from 'next/server'
import { findMagicOrder, shippingOptions } from '@/lib/razorpay/magic'
import { readMagicRequest } from '@/lib/razorpay/magic-http'

export const runtime = 'nodejs'

/** Called by Razorpay Magic Checkout for delivery and COD availability per address. */
export async function POST(request: Request) {
  const body = await readMagicRequest(request, 'MAGIC_SHIPPING_SECRET')
  if (!body || !Array.isArray(body.addresses)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
  try {
    const order = await findMagicOrder({ receipt: body.order_id, razorpayOrderId: body.razorpay_order_id })
    const addresses = await shippingOptions(order, body.addresses as Array<Record<string, unknown>>)
    return NextResponse.json({ addresses })
  } catch (error) {
    console.error('Magic shipping-info error:', error)
    return NextResponse.json({ error: 'Shipping is unavailable' }, { status: 400 })
  }
}
