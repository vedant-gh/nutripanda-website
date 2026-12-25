// Google Analytics 4 purchase event, sent once per order from the confirmation
// page. Google Ads imports this GA4 "purchase" as its conversion, so campaigns
// can optimise for real sales. The site-wide GA tag is kept off checkout and
// order-confirmation (their URLs carry access tokens), so this loads gtag on
// its own with page_view disabled and a token-free page_location. No name,
// email, phone or address is ever sent.

export const GOOGLE_ANALYTICS_ID = 'G-36C4W69KTP'
// Optional direct Google Ads conversion (AW-XXXXXXXXX/label). Set both in Netlify
// env once the Google Ads account exists; GA4 import works without them.
const ADS_ID = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID
const ADS_PURCHASE_LABEL = process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_LABEL

type Gtag = (...args: unknown[]) => void
declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
  }
}

function ensureGtag(): Gtag {
  window.dataLayer = window.dataLayer || []
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // gtag.js expects the arguments object itself.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments)
    }
    window.gtag('js', new Date())
  }
  if (!document.getElementById('gtag-purchase-src')) {
    const s = document.createElement('script')
    s.id = 'gtag-purchase-src'
    s.async = true
    s.src = `https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ANALYTICS_ID}`
    document.head.appendChild(s)
  }
  return window.gtag
}

export type PurchaseInput = {
  orderNumber: string
  totalPaise: number
  items: { id: string; name: string; price: number; quantity: number }[]
  paymentMethod?: string
}

export function trackGooglePurchase(order: PurchaseInput): void {
  if (typeof window === 'undefined') return
  if (window.location.hostname !== 'nutripanda.in') return
  try {
    const gtag = ensureGtag()
    const page_location = `${window.location.origin}/order-confirmation`
    gtag('config', GOOGLE_ANALYTICS_ID, { send_page_view: false, page_location })
    const value = Number((order.totalPaise / 100).toFixed(2))
    gtag('event', 'purchase', {
      send_to: GOOGLE_ANALYTICS_ID,
      transaction_id: order.orderNumber,
      value,
      currency: 'INR',
      payment_type: order.paymentMethod,
      items: order.items.map((item) => ({
        item_id: item.id,
        item_name: item.name,
        item_brand: 'NutriPanda',
        price: Number((item.price / 100).toFixed(2)),
        quantity: item.quantity,
      })),
    })
    if (ADS_ID && ADS_PURCHASE_LABEL) {
      gtag('config', ADS_ID, { send_page_view: false, page_location })
      gtag('event', 'conversion', {
        send_to: `${ADS_ID}/${ADS_PURCHASE_LABEL}`,
        value,
        currency: 'INR',
        transaction_id: order.orderNumber,
      })
    }
  } catch {
    // Analytics must never break the confirmation page.
  }
}
