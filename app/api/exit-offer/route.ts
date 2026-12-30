import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { consumeCheckoutRateLimit } from '@/lib/supabase/queries'
import { createRateLimitScope, getClientIp } from '@/lib/orders/checkout-validation'
import { createExitOfferCode, EXIT_OFFER_TTL_MS } from '@/lib/orders/exit-offer'

export const runtime = 'nodejs'

const HEADERS = { 'Cache-Control': 'no-store, max-age=0' }

/** Issues a one-time "extra ₹50" code for the exit-intent popup (30 minutes). */
export async function POST(request: Request) {
  if (process.env.NEXT_PUBLIC_EXIT_OFFER !== '1') {
    return NextResponse.json({ error: 'Not available' }, { status: 404, headers: HEADERS })
  }
  const origin = request.headers.get('origin')
  const site = process.env.NEXT_PUBLIC_SITE_URL
  if (process.env.NODE_ENV === 'production' && site && origin && new URL(site).origin !== origin
    && !origin.endsWith('.netlify.app')) {
    return NextResponse.json({ error: 'Not allowed' }, { status: 403, headers: HEADERS })
  }

  try {
    const allowed = await consumeCheckoutRateLimit({
      scope_key: createRateLimitScope('ip', getClientIp(request)),
      action: 'exit_offer',
      // Mobile networks in India put many people behind one IP, so this is a
      // loose abuse cap; the once-per-7-days rule is enforced on the device.
      limit: 30,
      window_seconds: 24 * 60 * 60,
    })
    if (!allowed) {
      return NextResponse.json({ error: 'Offer already used' }, { status: 429, headers: HEADERS })
    }

    const supabase = getSupabaseAdmin()
    const expiresAt = new Date(Date.now() + EXIT_OFFER_TTL_MS).toISOString()
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const code = createExitOfferCode()
      const { error } = await supabase.from('exit_offers').insert({ code, expires_at: expiresAt })
      if (!error) return NextResponse.json({ code, expires_at: expiresAt }, { headers: HEADERS })
      if (error.code !== '23505') throw error
    }
    throw new Error('Could not create a unique code')
  } catch (error) {
    console.error('Exit offer error:', error)
    return NextResponse.json({ error: 'Offer unavailable' }, { status: 500, headers: HEADERS })
  }
}
