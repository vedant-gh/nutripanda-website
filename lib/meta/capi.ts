import { createHash } from 'node:crypto'
import type { Order } from '@/types/supabase'

// Server-side Meta Conversions API client.
//
// Configuration (Netlify environment variables):
//   NEXT_PUBLIC_META_PIXEL_ID  Pixel / dataset ID (also used by the browser pixel)
//   META_CAPI_TOKEN            Conversions API access token (secret, server only)
//   META_TEST_EVENT_CODE       Optional. Routes events to Events Manager → Test events
//
// Every call is best-effort: a missing config, a Meta outage or a timeout is
// logged and swallowed so it can never break checkout or payment handling.

const GRAPH_API_VERSION = 'v21.0'
const REQUEST_TIMEOUT_MS = 3000

export type MetaServerEventName =
  | 'PageView'
  | 'ViewContent'
  | 'AddToCart'
  | 'InitiateCheckout'
  | 'Purchase'

export interface MetaCustomData {
  currency?: string
  value?: number
  content_ids?: string[]
  content_type?: 'product'
  content_name?: string
  num_items?: number
  order_id?: string
}

export interface MetaRequestContext {
  clientIp?: string
  userAgent?: string
  fbp?: string
  fbc?: string
  sourceUrl?: string
}

interface MetaUserData {
  em?: string[]
  ph?: string[]
  fn?: string[]
  ln?: string[]
  ct?: string[]
  st?: string[]
  zp?: string[]
  country?: string[]
  client_ip_address?: string
  client_user_agent?: string
  fbp?: string
  fbc?: string
}

function pixelId(): string | null {
  const id = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim()
  return id && /^\d{5,20}$/.test(id) ? id : null
}

export function metaCapiConfigured(): boolean {
  return Boolean(pixelId() && process.env.META_CAPI_TOKEN?.trim())
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

function hashed(value: string | null | undefined): string[] | undefined {
  const normalized = value?.trim().toLowerCase()
  return normalized ? [sha256(normalized)] : undefined
}

function normalizePhone(phone: string | null | undefined): string | undefined {
  const digits = phone?.replace(/\D/g, '') ?? ''
  if (!digits) return undefined
  // Checkout collects Indian mobile numbers; Meta expects a country code.
  if (digits.length === 10) return `91${digits}`
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`
  return digits
}

function readCookie(cookieHeader: string | null, name: string): string | undefined {
  if (!cookieHeader) return undefined
  for (const part of cookieHeader.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=')
    if (rawKey === name) {
      const value = rest.join('=').trim()
      return value && value.length <= 512 ? decodeURIComponent(value) : undefined
    }
  }
  return undefined
}

/** Extracts IP, user agent and Meta browser cookies from an incoming request. */
export function metaContextFromRequest(request: Request): MetaRequestContext {
  const headers = request.headers
  const clientIp =
    headers.get('x-nf-client-connection-ip') ??
    headers.get('cf-connecting-ip') ??
    headers.get('x-forwarded-for')?.split(',', 1)[0]?.trim() ??
    undefined
  const cookies = headers.get('cookie')
  return {
    clientIp: clientIp || undefined,
    userAgent: headers.get('user-agent')?.slice(0, 512) || undefined,
    fbp: readCookie(cookies, '_fbp'),
    fbc: readCookie(cookies, '_fbc'),
    sourceUrl: headers.get('referer') ?? undefined,
  }
}

function orderUserData(order: Order): MetaUserData {
  const [firstName, ...rest] = (order.customer_name ?? '').trim().split(/\s+/)
  const phone = normalizePhone(order.customer_phone)
  return {
    em: hashed(order.customer_email),
    ph: phone ? [sha256(phone)] : undefined,
    fn: hashed(firstName),
    ln: hashed(rest.join(' ')),
    ct: hashed(order.shipping_address?.city?.replace(/\s+/g, '')),
    st: hashed(order.shipping_address?.state?.replace(/\s+/g, '')),
    zp: hashed(order.shipping_address?.pincode),
    country: hashed('in'),
  }
}

function contextUserData(context: MetaRequestContext): MetaUserData {
  return {
    client_ip_address: context.clientIp && context.clientIp !== 'unknown' ? context.clientIp : undefined,
    client_user_agent: context.userAgent,
    fbp: context.fbp,
    fbc: context.fbc,
  }
}

function defaultSourceUrl(path = '/'): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://nutripanda.in'
  try {
    return new URL(path, base).toString()
  } catch {
    return 'https://nutripanda.in/'
  }
}

export async function sendMetaServerEvent(event: {
  eventName: MetaServerEventName
  eventId: string
  context?: MetaRequestContext
  order?: Order
  customData?: MetaCustomData
  actionSource?: 'website' | 'system_generated'
}): Promise<void> {
  const id = pixelId()
  const token = process.env.META_CAPI_TOKEN?.trim()
  if (!id || !token) return

  const context = event.context ?? {}
  const userData: MetaUserData = {
    ...(event.order ? orderUserData(event.order) : {}),
    ...contextUserData(context),
  }

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: event.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: event.eventId,
        action_source: event.actionSource ?? 'website',
        event_source_url: context.sourceUrl ?? defaultSourceUrl(),
        user_data: userData,
        custom_data: event.customData,
      },
    ],
  }
  const testCode = process.env.META_TEST_EVENT_CODE?.trim()
  if (testCode) payload.test_event_code = testCode

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_API_VERSION}/${id}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      }
    )
    if (!response.ok) {
      const detail = (await response.text().catch(() => '')).slice(0, 500)
      console.error(`Meta CAPI ${event.eventName} rejected (${response.status}): ${detail}`)
    }
  } catch (error) {
    console.error(`Meta CAPI ${event.eventName} failed:`, error instanceof Error ? error.message : error)
  } finally {
    clearTimeout(timeout)
  }
}

/** Purchase event for a finalized order. event_id is stable per order so the
 *  browser callback and the Razorpay webhook can never double count it. */
export async function sendMetaPurchase(order: Order, context?: MetaRequestContext): Promise<void> {
  if (!metaCapiConfigured()) return
  const items = Array.isArray(order.items) ? order.items : []
  await sendMetaServerEvent({
    eventName: 'Purchase',
    eventId: `purchase_${order.id}`,
    order,
    context: {
      ...context,
      sourceUrl: context?.sourceUrl ?? defaultSourceUrl('/order-confirmation'),
    },
    customData: {
      currency: 'INR',
      value: order.total_amount / 100,
      content_type: 'product',
      content_ids: items.map((item) => item.productId),
      num_items: items.reduce((sum, item) => sum + item.quantity, 0),
      order_id: order.order_number,
    },
  })
}
