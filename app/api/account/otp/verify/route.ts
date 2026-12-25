import { NextResponse } from 'next/server'
import { codeMatches, consumeLimit, emailForPhone, OTP_MAX_ATTEMPTS, OTP_TTL_SECONDS, readChallenge } from '@/lib/customer-otp'
import { createSessionToken, customerSessionCookieOptions, SESSION_COOKIE } from '@/lib/customer-auth'
import { readBoundedJsonObject } from '@/lib/utils/request-input'

// Checks a WhatsApp login code and, if it is right, signs the customer in with
// the same 30-day order-tracking session the email link gives.

function json(body: unknown, status = 200) {
  const res = NextResponse.json(body, { status })
  res.headers.set('Cache-Control', 'no-store')
  return res
}

export async function POST(request: Request) {
  try {
    const parsed = await readBoundedJsonObject(request, { maxBytes: 2048 })
    if (!parsed.ok) return json({ error: 'Invalid request' }, 400)

    const challenge = readChallenge(parsed.value.challenge)
    if (!challenge) return json({ error: 'This code has expired. Please request a new one.' }, 400)

    const allowed = await consumeLimit(challenge.nonce, 'customer_otp_try', OTP_MAX_ATTEMPTS, OTP_TTL_SECONDS)
    if (!allowed) return json({ error: 'Too many wrong tries. Please request a new code.' }, 429)

    if (!codeMatches(challenge, parsed.value.code)) {
      return json({ error: 'That code is not right. Please check WhatsApp and try again.' }, 400)
    }

    // Each code signs in once.
    const firstUse = await consumeLimit(challenge.nonce, 'customer_otp_used', 1, OTP_TTL_SECONDS)
    if (!firstUse) return json({ error: 'This code was already used. Please request a new one.' }, 400)

    const email = await emailForPhone(challenge.phone)
    if (!email) return json({ error: 'We could not find orders for this number.' }, 404)

    const res = json({ ok: true })
    res.cookies.set(SESSION_COOKIE, createSessionToken(email), customerSessionCookieOptions)
    return res
  } catch {
    console.error('[otp] verify failed')
    return json({ error: 'Login is temporarily unavailable. Please try again.' }, 503)
  }
}
