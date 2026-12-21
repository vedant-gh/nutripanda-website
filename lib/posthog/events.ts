import posthog from 'posthog-js'
import { trackMetaEvent } from '@/lib/meta/pixel'
import { isLiveSite } from '@/lib/utils/live-site'

function capture(event: string, properties: Record<string, unknown>) {
  if (!isLiveSite()) return
  posthog.capture(event, properties)
}

// Fires Meta InitiateCheckout once per page load; the checkout page re-runs
// trackCheckoutStarted whenever the cart changes.
let metaCheckoutTracked = false

// ── E-commerce funnel events ──

export function trackProductViewed(product: {
  product_id: string
  product_name: string
  price: number
  color_theme: string | null
  slug: string
}) {
  capture('product_viewed', {
    product_id: product.product_id,
    product_name: product.product_name,
    price_paise: product.price,
    price_inr: product.price / 100,
    color_theme: product.color_theme,
    slug: product.slug,
  })
  trackMetaEvent('ViewContent', {
    content_ids: [product.product_id],
    content_type: 'product',
    content_name: product.product_name,
    currency: 'INR',
    value: product.price / 100,
  })
}

export function trackAddToCart(product: {
  product_id: string
  product_name: string
  price: number
  quantity: number
  color_theme: string | null
}) {
  capture('add_to_cart', {
    product_id: product.product_id,
    product_name: product.product_name,
    price_paise: product.price,
    price_inr: product.price / 100,
    quantity: product.quantity,
    color_theme: product.color_theme,
  })
  trackMetaEvent('AddToCart', {
    content_ids: [product.product_id],
    content_type: 'product',
    content_name: product.product_name,
    currency: 'INR',
    value: (product.price * product.quantity) / 100,
    num_items: product.quantity,
  })
}

export function trackRemoveFromCart(product: {
  product_id: string
  product_name: string
}) {
  capture('remove_from_cart', {
    product_id: product.product_id,
    product_name: product.product_name,
  })
}

export function trackCartOpened(itemCount: number, cartTotal: number) {
  capture('cart_opened', {
    item_count: itemCount,
    cart_total_paise: cartTotal,
    cart_total_inr: cartTotal / 100,
  })
}

export function trackCheckoutStarted(itemCount: number, cartTotal: number) {
  capture('checkout_started', {
    item_count: itemCount,
    cart_total_paise: cartTotal,
    cart_total_inr: cartTotal / 100,
  })
  if (!metaCheckoutTracked) {
    metaCheckoutTracked = true
    trackMetaEvent('InitiateCheckout', {
      currency: 'INR',
      value: cartTotal / 100,
      num_items: itemCount,
    })
  }
}

// Recordings are off at checkout, so these show where people stop. They carry
// field names only, never what was typed.
export function trackCheckoutFieldCompleted(field: string) {
  capture('checkout_field_completed', { field })
}

export function trackCheckoutFormError(fields: string[]) {
  capture('checkout_form_error', { fields })
}

export function trackPaymentMethodSelected(method: 'prepaid' | 'cod') {
  capture('checkout_payment_method_selected', { payment_method: method })
}

export function trackPaymentInitiated(amount: number) {
  capture('payment_initiated', {
    amount_paise: amount,
    amount_inr: amount / 100,
  })
}

export function trackPaymentCompleted(order: {
  total_amount: number
  item_count: number
  payment_method: 'prepaid' | 'cod'
}) {
  capture('payment_completed', {
    total_paise: order.total_amount,
    total_inr: order.total_amount / 100,
    item_count: order.item_count,
    payment_method: order.payment_method,
  })
}

export function trackPaymentFailed(reason?: string) {
  capture('payment_failed', {
    reason: reason || 'unknown',
  })
}

export function trackCouponApplied(discountPercent: number) {
  capture('coupon_applied', {
    discount_percent: discountPercent,
  })
}
