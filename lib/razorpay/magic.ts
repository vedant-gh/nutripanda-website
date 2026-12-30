import 'server-only'

import crypto from 'node:crypto'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import {
  createCodOrderAtomic,
  finalizeRazorpayPayment,
  reservePrepaidOrder,
} from '@/lib/supabase/queries'
import { getRazorpayInstance, verifyRazorpaySignature } from '@/lib/razorpay/utils'
import { RazorpayPaymentStateError } from '@/lib/razorpay/payment-state'
import { COD_FEE, SHIPPING_COST } from '@/lib/utils/constants'
import { comboDiscount } from '@/lib/utils/combo'
import { getActivePublicCoupons } from '@/lib/utils/coupons'
import {
  buildCanonicalOrderItems,
  CheckoutValidationError,
  type CheckoutProduct,
} from '@/lib/orders/checkout-validation'
import { loadCanonicalCart, resolveOrderDiscount } from '@/lib/orders/checkout-pricing'
import { claimExitOffer, isExitOfferCode } from '@/lib/orders/exit-offer'
import { checkCheckoutServiceability } from '@/lib/proship/serviceability'
import { createShipmentForOrder, liveShipmentsEnabled } from '@/lib/proship/fulfillment'
import { sendMetaPurchase, type MetaRequestContext } from '@/lib/meta/capi'
import type { Order, OrderItem } from '@/types/supabase'
import {
  createMagicReceipt,
  decodeMagicCart,
  encodeMagicCart,
  MAGIC_COD_MAX_UNITS,
  MAGIC_NOTE_CART,
  MAGIC_NOTE_FLAG,
  magicStateName,
  normalizeMagicPhone,
  promotionValue,
  type MagicCartLine,
} from './magic-core'

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://nutripanda.in').replace(/\/$/, '')

interface MagicAddress {
  id?: string
  name?: string
  line1?: string
  line2?: string
  city?: string
  state?: string
  zipcode?: string
  country?: string
  contact?: string
}

interface MagicGatewayOrder {
  id: string
  receipt: string
  amount: number | string
  amount_paid?: number | string
  currency: string
  status: string
  notes?: Record<string, string> | unknown[]
  promotions?: Array<{ code?: string; type?: string; value?: number }>
  customer_details?: {
    contact?: string
    email?: string
    shipping_address?: MagicAddress
    billing_address?: MagicAddress
  }
  shipping_address?: MagicAddress
  cod_fee?: number
  shipping_fee?: number
}

interface MagicGatewayPayment {
  id: string
  order_id: string
  amount: number | string
  currency: string
  status: string
  method?: string
  captured?: boolean
  email?: string
  contact?: string
}

interface MagicRazorpay {
  orders: {
    create: (body: Record<string, unknown>) => Promise<MagicGatewayOrder>
    fetch: (id: string) => Promise<MagicGatewayOrder>
    all: (query: { receipt: string; count?: number }) => Promise<{ items: MagicGatewayOrder[] }>
  }
  payments: {
    fetch: (id: string) => Promise<MagicGatewayPayment>
  }
}

function razorpay(): MagicRazorpay {
  return getRazorpayInstance() as unknown as MagicRazorpay
}

function absoluteImage(url: string): string {
  if (!url) return `${SITE_URL}/icon.png`
  return url.startsWith('http') ? url : `${SITE_URL}${url.startsWith('/') ? '' : '/'}${url}`
}

function notesOf(order: MagicGatewayOrder): Record<string, string> {
  return order.notes && !Array.isArray(order.notes) ? order.notes : {}
}

export function isMagicOrder(order: Pick<MagicGatewayOrder, 'notes'>): boolean {
  return notesOf(order as MagicGatewayOrder)[MAGIC_NOTE_FLAG] === '1'
}

function cartOf(order: MagicGatewayOrder): MagicCartLine[] {
  if (!isMagicOrder(order)) throw new CheckoutValidationError('Not a NutriPanda checkout')
  const cart = decodeMagicCart(notesOf(order)[MAGIC_NOTE_CART])
  if (!cart) throw new CheckoutValidationError('Checkout cart is invalid')
  return cart
}

function units(items: { quantity: number }[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0)
}

/** Item prices from the database. Stock is checked by the order functions themselves. */
async function pricedItems(cart: MagicCartLine[], checkStock: boolean) {
  const supabase = getSupabaseAdmin()
  if (checkStock) return loadCanonicalCart(supabase, cart)
  const { data, error } = await supabase
    .from('products')
    .select('id, name, slug, price, images, inventory_count, is_active')
    .in('id', cart.map((line) => line.productId))
  if (error) throw error
  const products = ((data ?? []) as CheckoutProduct[]).map((product) => ({
    ...product,
    inventory_count: Number.MAX_SAFE_INTEGER,
  }))
  return buildCanonicalOrderItems(cart, products)
}

// ---------------------------------------------------------------------------
// 1. Create the Razorpay order when the shopper taps checkout.
// ---------------------------------------------------------------------------

export async function createMagicOrder(cart: MagicCartLine[]) {
  const { items, subtotal } = await pricedItems(cart, true)
  const combo = Math.min(comboDiscount(units(items)), subtotal)
  const itemTotal = subtotal - combo
  const receipt = createMagicReceipt(crypto.randomBytes(12).toString('hex'))

  const order = await razorpay().orders.create({
    amount: itemTotal + SHIPPING_COST,
    currency: 'INR',
    receipt,
    notes: {
      [MAGIC_NOTE_FLAG]: '1',
      [MAGIC_NOTE_CART]: encodeMagicCart(items.map(({ productId, quantity }) => ({ productId, quantity }))),
    },
    // Combo saving is taken off the total, as Razorpay asks for discounts.
    line_items_total: itemTotal,
    line_items: items.map((item) => ({
      type: 'e-commerce',
      sku: item.slug,
      variant_id: item.productId,
      price: item.price,
      offer_price: item.price,
      quantity: item.quantity,
      name: item.name,
      description: `${item.name}, 30 gummies`,
      image_url: absoluteImage(item.image),
      product_url: `${SITE_URL}/products/${item.slug}`,
    })),
  })

  if (!order.id?.startsWith('order_')) throw new Error('Razorpay returned an invalid order')
  return { razorpayOrderId: order.id, amount: itemTotal + SHIPPING_COST, items }
}

// ---------------------------------------------------------------------------
// 2. Endpoints Razorpay calls while the shopper is in Magic Checkout.
// ---------------------------------------------------------------------------

export async function findMagicOrder(input: { receipt?: unknown; razorpayOrderId?: unknown }) {
  if (typeof input.razorpayOrderId === 'string' && /^order_[A-Za-z0-9]{8,64}$/.test(input.razorpayOrderId)) {
    const order = await razorpay().orders.fetch(input.razorpayOrderId)
    if (typeof input.receipt === 'string' && input.receipt && order.receipt !== input.receipt) {
      throw new CheckoutValidationError('Order does not match')
    }
    return order
  }
  if (typeof input.receipt === 'string' && /^npm_[A-Za-z0-9_]{8,36}$/.test(input.receipt)) {
    const { items } = await razorpay().orders.all({ receipt: input.receipt, count: 1 })
    if (items?.[0]) return items[0]
  }
  throw new CheckoutValidationError('Order not found')
}

export async function shippingOptions(order: MagicGatewayOrder, addresses: Array<Record<string, unknown>>) {
  const { items, subtotal } = await pricedItems(cartOf(order), false)
  const combo = Math.min(comboDiscount(units(items)), subtotal)
  const value = Math.max(1, subtotal - combo)
  const codAllowed = units(items) <= MAGIC_COD_MAX_UNITS

  return Promise.all(addresses.slice(0, 10).map(async (address) => {
    const zipcode = String(address.zipcode ?? '').trim()
    const country = String(address.country ?? 'IN').toUpperCase()
    let prepaid = false
    let cod = false
    if (country === 'IN' && /^[1-9]\d{5}$/.test(zipcode)) {
      const [prepaidResult, codResult] = await Promise.allSettled([
        checkCheckoutServiceability({ pincode: zipcode, paymentMethod: 'prepaid', items, totalAmountPaise: value }),
        codAllowed
          ? checkCheckoutServiceability({ pincode: zipcode, paymentMethod: 'cod', items, totalAmountPaise: value + COD_FEE })
          : Promise.resolve({ serviceable: false }),
      ])
      prepaid = prepaidResult.status === 'fulfilled' && prepaidResult.value.serviceable
      cod = prepaid && codResult.status === 'fulfilled' && codResult.value.serviceable
    }
    return {
      id: String(address.id ?? '0'),
      zipcode,
      country,
      shipping_methods: [{
        id: 'standard',
        name: 'Standard delivery',
        description: 'Arrives in 5–9 business days',
        serviceable: prepaid,
        shipping_fee: SHIPPING_COST,
        cod,
        cod_fee: cod ? COD_FEE : 0,
      }],
    }
  }))
}

export async function listPromotions(order: MagicGatewayOrder) {
  const { items, subtotal } = await pricedItems(cartOf(order), false)
  const afterCombo = subtotal - Math.min(comboDiscount(units(items)), subtotal)
  return getActivePublicCoupons()
    .filter((coupon) => afterCombo >= coupon.minSubtotal)
    .map((coupon) => ({ code: coupon.code, summary: coupon.label }))
}

export type ApplyPromotionResult =
  | { ok: true; promotion: Record<string, unknown> }
  | { ok: false; failure_code: 'INVALID_PROMOTION' | 'REQUIREMENT_NOT_MET'; failure_reason: string }

export async function applyPromotion(order: MagicGatewayOrder, rawCode: unknown): Promise<ApplyPromotionResult> {
  const code = typeof rawCode === 'string' ? rawCode.replace(/\s+/g, '').toUpperCase() : ''
  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) {
    return { ok: false, failure_code: 'INVALID_PROMOTION', failure_reason: 'This coupon code is not valid' }
  }
  const { items, subtotal } = await pricedItems(cartOf(order), false)
  const combo = Math.min(comboDiscount(units(items)), subtotal)
  try {
    const result = await resolveOrderDiscount(getSupabaseAdmin(), code, items, subtotal)
    const value = promotionValue(result.discount, combo)
    if (value <= 0) {
      return { ok: false, failure_code: 'REQUIREMENT_NOT_MET', failure_reason: 'Your combo saving is already better than this coupon' }
    }
    return {
      ok: true,
      promotion: {
        reference_id: result.couponCode ?? code,
        type: 'coupon',
        code: result.couponCode ?? code,
        value,
        value_type: 'fixed_amount',
        description: isExitOfferCode(code) ? `Extra ₹50 + best coupon: ₹${Math.round(value / 100)} off` : `₹${Math.round(value / 100)} off`,
      },
    }
  } catch (error) {
    if (error instanceof CheckoutValidationError) {
      const minimum = /add ₹|minimum|more to use/i.test(error.message)
      return {
        ok: false,
        failure_code: minimum ? 'REQUIREMENT_NOT_MET' : 'INVALID_PROMOTION',
        failure_reason: error.message,
      }
    }
    throw error
  }
}

// ---------------------------------------------------------------------------
// 3. Record the order once Razorpay says it was paid or placed as COD.
// ---------------------------------------------------------------------------

export class MagicCompletionError extends Error {
  status: number
  constructor(message: string, status = 409) {
    super(message)
    this.name = 'MagicCompletionError'
    this.status = status
  }
}

function amountOf(value: number | string | undefined): number {
  const amount = Number(value)
  if (!Number.isSafeInteger(amount) || amount < 0) throw new RazorpayPaymentStateError('Invalid amount')
  return amount
}

function customerFrom(order: MagicGatewayOrder, payment: MagicGatewayPayment) {
  const address = order.shipping_address ?? order.customer_details?.shipping_address ?? {}
  const phone = normalizeMagicPhone(order.customer_details?.contact)
    ?? normalizeMagicPhone(address.contact)
    ?? normalizeMagicPhone(payment.contact)
  if (!phone) throw new MagicCompletionError('Checkout has no valid phone number')

  const rawEmail = (order.customer_details?.email || payment.email || '').trim().toLowerCase()
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) && !rawEmail.endsWith('@razorpay.com')
    ? rawEmail
    : `guest+91${phone}@nutripanda.in`

  const pincode = String(address.zipcode ?? '').trim()
  const line1 = String(address.line1 ?? '').trim()
  const city = String(address.city ?? '').trim()
  const state = magicStateName(address.state)
  if (!/^[1-9]\d{5}$/.test(pincode) || line1.length < 3 || city.length < 2 || state.length < 2) {
    throw new MagicCompletionError('Checkout address is incomplete')
  }
  const line2 = String(address.line2 ?? '').trim()

  return {
    customer_name: String(address.name ?? '').trim().slice(0, 100) || 'NutriPanda customer',
    customer_email: email,
    customer_phone: phone,
    // Order and delivery updates on WhatsApp go to the number the shopper typed.
    customer_whatsapp_opted_in: true,
    shipping_address: {
      line1: line1.slice(0, 200),
      ...(line2 ? { line2: line2.slice(0, 200) } : {}),
      city: city.slice(0, 100),
      state: state.slice(0, 100),
      pincode,
    },
  }
}

export interface MagicCompletion {
  order: Order
  created: boolean
  paymentMethod: 'prepaid' | 'cod'
  requiresRefund: boolean
}

/**
 * Records a Magic Checkout order in our database. Safe to call more than once
 * (browser and webhook both call it): the Razorpay order id is the idempotency key.
 */
export async function completeMagicOrder(input: {
  razorpayOrderId: string
  paymentId: string
  signature?: string
  meta?: MetaRequestContext
}): Promise<MagicCompletion> {
  if (input.signature !== undefined
    && !verifyRazorpaySignature(input.razorpayOrderId, input.paymentId, input.signature)) {
    throw new MagicCompletionError('Invalid payment signature', 400)
  }

  const [gatewayOrder, payment] = await Promise.all([
    razorpay().orders.fetch(input.razorpayOrderId),
    razorpay().payments.fetch(input.paymentId),
  ])
  if (payment.id !== input.paymentId || payment.order_id !== gatewayOrder.id || gatewayOrder.id !== input.razorpayOrderId) {
    throw new MagicCompletionError('Payment does not belong to this order', 400)
  }
  if (gatewayOrder.currency !== 'INR' || payment.currency !== 'INR') {
    throw new MagicCompletionError('Payment currency mismatch')
  }

  const cart = cartOf(gatewayOrder)
  const { items, subtotal } = await pricedItems(cart, false)
  const couponCode = gatewayOrder.promotions?.find((promotion) => promotion.code)?.code?.toUpperCase()
  const discount = await resolveOrderDiscount(getSupabaseAdmin(), couponCode, items, subtotal, `magic_${gatewayOrder.id}`)
  const customer = customerFrom(gatewayOrder, payment)
  const idempotencyKey = `magic_${gatewayOrder.id}`
  const fingerprint = crypto.createHash('sha256').update(`magic:${gatewayOrder.id}`).digest('hex')
  const paidAmount = amountOf(payment.amount)
  const base = {
    ...customer,
    items: items as OrderItem[],
    subtotal,
    shipping_cost: SHIPPING_COST,
    discount: discount.discount,
    coupon_code: discount.couponCode,
    lead_coupon_code: discount.leadCouponCode,
    idempotency_key: idempotencyKey,
    request_fingerprint: fingerprint,
  }

  if (payment.method === 'cod') {
    if (payment.status !== 'pending' && payment.status !== 'captured') {
      throw new MagicCompletionError('Cash on delivery order was not placed')
    }
    if (units(items) > MAGIC_COD_MAX_UNITS) {
      throw new MagicCompletionError('Cash on delivery is limited to 3 packs')
    }
    const total = subtotal + SHIPPING_COST + COD_FEE - discount.discount
    if (paidAmount !== total) {
      console.error('Magic COD amount mismatch', { order: gatewayOrder.id, paidAmount, total })
      throw new MagicCompletionError('Order total does not match')
    }
    const { order, created } = await createCodOrderAtomic({
      ...base,
      cod_fee: COD_FEE,
      payment_method: 'cod',
      total_amount: total,
      razorpay_order_id: gatewayOrder.id,
    })
    await claimExitOffer(getSupabaseAdmin(), discount.couponCode, idempotencyKey, order.id)
    if (created) await sendMetaPurchase(order, input.meta)
    return { order, created, paymentMethod: 'cod', requiresRefund: false }
  }

  // Prepaid: the payment must be captured for exactly our recomputed total.
  const total = subtotal + SHIPPING_COST - discount.discount
  if (payment.status !== 'captured' || payment.captured === false) {
    throw new RazorpayPaymentStateError('Payment has not been captured')
  }
  if (gatewayOrder.status !== 'paid') {
    throw new RazorpayPaymentStateError('Razorpay order is not paid')
  }
  if (paidAmount !== total) {
    console.error('Magic prepaid amount mismatch', { order: gatewayOrder.id, paidAmount, total })
    throw new RazorpayPaymentStateError('Payment amount mismatch')
  }

  const { order: reserved } = await reservePrepaidOrder({
    ...base,
    total_amount: total,
    razorpay_order_id: gatewayOrder.id,
  })
  const result = await finalizeRazorpayPayment({
    order_id: reserved.id,
    razorpay_order_id: gatewayOrder.id,
    razorpay_payment_id: payment.id,
    razorpay_signature: input.signature,
    amount: paidAmount,
    currency: 'INR',
  })

  await claimExitOffer(getSupabaseAdmin(), discount.couponCode, idempotencyKey, result.order.id)
  if (result.requires_refund) {
    console.error('Magic payment requires a refund before fulfillment', {
      orderId: result.order.id,
      reason: result.payment_review_reason,
    })
  }
  if (result.newly_finalized && !result.requires_refund) {
    if (liveShipmentsEnabled()) {
      try {
        await createShipmentForOrder(result.order)
      } catch (error) {
        console.error(`Auto-ship failed for order ${result.order.order_number}:`, error)
      }
    }
    await sendMetaPurchase(result.order, input.meta)
  }
  return {
    order: result.order,
    created: result.newly_finalized,
    paymentMethod: 'prepaid',
    requiresRefund: result.requires_refund,
  }
}
