import { NextResponse } from 'next/server'
import {
  metaCapiConfigured,
  metaContextFromRequest,
  sendMetaServerEvent,
  type MetaCustomData,
} from '@/lib/meta/capi'

export const runtime = 'nodejs'

// Relays browser funnel events to the Meta Conversions API with the same
// event_id the pixel used, so Meta can deduplicate them. Purchase is NOT
// accepted here: it is only sent server-side after a payment is verified or a
// COD order is created.

const ALLOWED_EVENTS = new Set(['ViewContent', 'AddToCart', 'InitiateCheckout'])
const EVENT_ID_PATTERN = /^[a-z_]{4,24}_[A-Za-z0-9-]{8,64}$/
const MAX_BODY_BYTES = 4096
const MAX_VALUE_INR = 100_000

function siteOrigins(request: Request): Set<string> {
  const origins = new Set<string>([new URL(request.url).origin])
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (configured) {
    try {
      origins.add(new URL(configured).origin)
    } catch {
      // ignore malformed config
    }
  }
  return origins
}

function cleanString(value: unknown, max: number): string | undefined {
  return typeof value === 'string' && value.trim() && value.length <= max ? value.trim() : undefined
}

function parseCustomData(value: unknown): MetaCustomData {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const raw = value as Record<string, unknown>
  const data: MetaCustomData = { currency: 'INR' }

  if (typeof raw.value === 'number' && Number.isFinite(raw.value) && raw.value >= 0 && raw.value <= MAX_VALUE_INR) {
    data.value = Math.round(raw.value * 100) / 100
  }
  if (Array.isArray(raw.content_ids)) {
    const ids = raw.content_ids
      .map((id) => cleanString(id, 64))
      .filter((id): id is string => Boolean(id))
      .slice(0, 20)
    if (ids.length) {
      data.content_ids = ids
      data.content_type = 'product'
    }
  }
  const name = cleanString(raw.content_name, 120)
  if (name) data.content_name = name
  if (typeof raw.num_items === 'number' && Number.isInteger(raw.num_items) && raw.num_items > 0 && raw.num_items <= 100) {
    data.num_items = raw.num_items
  }
  return data
}

export async function POST(request: Request) {
  // Only our own pages may relay events.
  const origin = request.headers.get('origin')
  if (!origin || !siteOrigins(request).has(origin)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (!metaCapiConfigured()) {
    return new NextResponse(null, { status: 204 })
  }

  let body: Record<string, unknown>
  try {
    const text = await request.text()
    if (text.length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    }
    const parsed: unknown = JSON.parse(text)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad body')
    body = parsed as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const eventName = typeof body.event_name === 'string' ? body.event_name : ''
  const eventId = typeof body.event_id === 'string' ? body.event_id : ''
  if (!ALLOWED_EVENTS.has(eventName) || !EVENT_ID_PATTERN.test(eventId)) {
    return NextResponse.json({ error: 'Invalid event' }, { status: 400 })
  }

  const context = metaContextFromRequest(request)
  const sourceUrl = cleanString(body.source_url, 2048)
  if (sourceUrl) {
    try {
      if (siteOrigins(request).has(new URL(sourceUrl).origin)) context.sourceUrl = sourceUrl
    } catch {
      // keep the Referer-derived URL
    }
  }

  await sendMetaServerEvent({
    eventName: eventName as 'ViewContent' | 'AddToCart' | 'InitiateCheckout',
    eventId,
    context,
    customData: parseCustomData(body.custom_data),
  })

  return new NextResponse(null, { status: 204 })
}
