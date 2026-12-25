import { createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto'
import { getSupabaseAdmin } from '@/lib/supabase/admin'
import { validateEmail, validatePhone } from '@/lib/utils/validators'

// WhatsApp login codes for the order-tracking page.
//
// The six-digit code is never stored. The browser holds a signed "challenge"
// (nonce, phone, expiry and a keyed hash of the code); the code itself only
// reaches the customer's WhatsApp. Verifying needs the server secret, so the
// challenge cannot be brute-forced offline. Attempts per challenge and
// single use are enforced with the existing consume_rate_limit database
// function, so no new table is needed.

export const OTP_TTL_SECONDS = 10 * 60
export const OTP_MAX_ATTEMPTS = 5

function secret(): string {
  const s = process.env.CUSTOMER_AUTH_SECRET
  if (!s || s.length < 32) throw new Error('CUSTOMER_AUTH_SECRET is not configured')
  return s
}

function hmac(data: string): string {
  return createHmac('sha256', secret()).update(data).digest('base64url')
}

/** 10-digit Indian mobile from inputs like "+91 98765 43210" or "098765-43210". */
export function normalizeIndianMobile(input: string): string | null {
  if (typeof input !== 'string' || input.length > 20) return null
  let d = input.replace(/\D/g, '')
  if (d.length === 12 && d.startsWith('91')) d = d.slice(2)
  if (d.length === 11 && d.startsWith('0')) d = d.slice(1)
  return validatePhone(d) ? d : null
}

/** Email on the most recent order placed with this mobile number, if any. */
export async function emailForPhone(phone: string): Promise<string | null> {
  const { data, error } = await getSupabaseAdmin()
    .from('orders')
    .select('customer_email, customer_phone, created_at')
    .ilike('customer_phone', `%${phone}`)
    .order('created_at', { ascending: false })
    .limit(5)
  if (error || !data) return null
  const match = data.find(
    (row) => typeof row.customer_phone === 'string' && row.customer_phone.replace(/\D/g, '').endsWith(phone),
  )
  const email = typeof match?.customer_email === 'string' ? match.customer_email.trim().toLowerCase() : ''
  return email && validateEmail(email) ? email : null
}

export function createOtp(phone: string): { code: string; challenge: string } {
  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const nonce = randomBytes(12).toString('base64url')
  const exp = Math.floor(Date.now() / 1000) + OTP_TTL_SECONDS
  const codeHash = hmac(`otp-code|${nonce}|${phone}|${code}`)
  const payload = Buffer.from(JSON.stringify({ n: nonce, p: phone, e: exp, h: codeHash })).toString('base64url')
  return { code, challenge: `${payload}.${hmac(`otp-challenge|${payload}`)}` }
}

type Challenge = { nonce: string; phone: string; codeHash: string }

export function readChallenge(challenge: unknown): Challenge | null {
  if (typeof challenge !== 'string' || challenge.length > 600) return null
  const [payload, sig] = challenge.split('.')
  if (!payload || !sig) return null
  const expected = Buffer.from(hmac(`otp-challenge|${payload}`))
  const given = Buffer.from(sig)
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null
  try {
    const v = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as Record<string, unknown>
    if (typeof v.n !== 'string' || typeof v.p !== 'string' || typeof v.e !== 'number' || typeof v.h !== 'string') return null
    if (v.e < Math.floor(Date.now() / 1000)) return null
    if (!validatePhone(v.p)) return null
    return { nonce: v.n, phone: v.p, codeHash: v.h }
  } catch {
    return null
  }
}

export function codeMatches(c: Challenge, code: unknown): boolean {
  if (typeof code !== 'string' || !/^\d{6}$/.test(code)) return false
  const expected = Buffer.from(c.codeHash)
  const given = Buffer.from(hmac(`otp-code|${c.nonce}|${c.phone}|${code}`))
  return expected.length === given.length && timingSafeEqual(expected, given)
}

/** One counted use of `action` for `key`; false once `limit` is reached in the window. */
export async function consumeLimit(key: string, action: string, limit: number, windowSeconds: number): Promise<boolean> {
  const scope = createHmac('sha256', secret()).update(`${action}:${key}`).digest('hex')
  const { data, error } = await getSupabaseAdmin().rpc('consume_rate_limit', {
    p_scope_key: scope,
    p_action: action,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  })
  if (error) throw error
  return data === true
}
