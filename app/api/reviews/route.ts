import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { consumeRateLimit } from '@/lib/supabase/queries'
import { createRateLimitScope, getClientIp } from '@/lib/orders/checkout-validation'
import { hasOnlyKeys, readBoundedJsonObject } from '@/lib/utils/request-input'

// Public review submission. Anyone can post; reviews publish immediately.
// Spam controls: honeypot field, strict lengths, no links, and per-IP rate
// limits (hashed, via the shared rate_limit_attempts table).

const MAX_BODY_BYTES = 8 * 1024
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const LINK_RE = /(https?:\/\/|www\.|\.(com|in|net|org|io|xyz|ru)\b)/i
const CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g

function noStore(response: NextResponse): NextResponse {
  response.headers.set('Cache-Control', 'no-store')
  return response
}

function fail(error: string, status = 400) {
  return noStore(NextResponse.json({ error }, { status }))
}

function clean(value: unknown): string | null {
  if (typeof value !== 'string') return null
  return value.replace(CONTROL_RE, '').replace(/[ \t]+/g, ' ').trim()
}

export async function POST(request: Request) {
  try {
    const parsed = await readBoundedJsonObject(request, { maxBytes: MAX_BODY_BYTES })
    if (!parsed.ok) return fail(parsed.error, parsed.status)

    const input = parsed.value
    if (!hasOnlyKeys(input, ['productId', 'name', 'city', 'rating', 'body', 'website'])) {
      return fail('Invalid request fields')
    }

    // Honeypot: real visitors never see or fill this field.
    if (typeof input.website === 'string' && input.website.trim() !== '') {
      return noStore(NextResponse.json({ ok: true }, { status: 201 }))
    }

    const productId = typeof input.productId === 'string' ? input.productId : ''
    const name = clean(input.name)
    const city = clean(input.city) || null
    const body = clean(input.body)
    const rating = input.rating

    if (!UUID_RE.test(productId)) return fail('Unknown product')
    if (!name || name.length < 2 || name.length > 60) {
      return fail('Please enter your name (2 to 60 characters)')
    }
    if (city && (city.length < 2 || city.length > 60)) {
      return fail('City should be 2 to 60 characters')
    }
    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      return fail('Please choose a rating from 1 to 5 stars')
    }
    if (!body || body.length < 10 || body.length > 1000) {
      return fail('Please write a review of 10 to 1000 characters')
    }
    if (LINK_RE.test(body) || LINK_RE.test(name) || (city && LINK_RE.test(city))) {
      return fail("Links aren't allowed in reviews")
    }

    const admin = getSupabaseAdmin()
    const { data: product, error: productError } = await admin
      .from('products')
      .select('id')
      .eq('id', productId)
      .eq('is_active', true)
      .maybeSingle()
    if (productError) throw productError
    if (!product) return fail('Unknown product')

    const ip = getClientIp(request)
    const [perProductAllowed, perDayAllowed] = await Promise.all([
      consumeRateLimit({
        scope_key: createRateLimitScope('review_ip_product', `${ip}:${productId}`),
        action: 'review_submit',
        limit: 2,
        window_seconds: 24 * 60 * 60,
      }),
      consumeRateLimit({
        scope_key: createRateLimitScope('review_ip', ip),
        action: 'review_submit',
        limit: 5,
        window_seconds: 24 * 60 * 60,
      }),
    ])
    if (!perProductAllowed || !perDayAllowed) {
      const response = fail('You have posted a few reviews already today. Please try again tomorrow.', 429)
      response.headers.set('Retry-After', '86400')
      return response
    }

    const { error } = await admin.from('product_reviews').insert({
      product_id: productId,
      reviewer_name: name,
      reviewer_city: city,
      rating,
      body,
    })
    if (error) throw error

    return noStore(NextResponse.json({ ok: true }, { status: 201 }))
  } catch {
    return fail('Something went wrong. Please try again.', 500)
  }
}
