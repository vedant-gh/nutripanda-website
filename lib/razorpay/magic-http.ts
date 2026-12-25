import 'server-only'

import crypto from 'node:crypto'

const MAX_BYTES = 32 * 1024

/**
 * Reads a JSON body sent by Razorpay Magic Checkout. When a secret is set in
 * the dashboard and in our env, the request must carry a matching HMAC.
 */
export async function readMagicRequest(
  request: Request,
  secretEnv: 'MAGIC_PROMOTIONS_SECRET' | 'MAGIC_SHIPPING_SECRET'
): Promise<Record<string, unknown> | null> {
  const raw = await request.text()
  if (Buffer.byteLength(raw, 'utf8') > MAX_BYTES) return null

  const secret = process.env[secretEnv]
  if (secret) {
    const received = (request.headers.get('x-razorpay-signature') ?? '').trim()
    const expected = crypto.createHmac('sha256', secret).update(raw).digest('hex')
    if (
      !/^[a-f0-9]{64}$/i.test(received)
      || !crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(received, 'hex'))
    ) {
      return null
    }
  }

  try {
    const value = JSON.parse(raw) as unknown
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value as Record<string, unknown>
      : null
  } catch {
    return null
  }
}
