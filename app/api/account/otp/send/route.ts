import { NextResponse } from 'next/server'
import { createOtp, consumeLimit, emailForPhone, normalizeIndianMobile } from '@/lib/customer-otp'
import { getClientIp } from '@/lib/orders/checkout-validation'
import { sendGetGabsTemplate, toWhatsAppNumber } from '@/lib/notifications/getgabs'
import { readBoundedJsonObject } from '@/lib/utils/request-input'

// Sends a six-digit login code on WhatsApp to a number that has ordered before.
// Every valid request gets the same answer and a challenge, whether or not the
// number has orders, so this cannot be used to test who is a customer.

const WINDOW = 15 * 60

function json(body: unknown, status = 200) {
  const res = NextResponse.json(body, { status })
  res.headers.set('Cache-Control', 'no-store')
  return res
}

export async function POST(request: Request) {
  try {
    const template = process.env.GETGABS_TEMPLATE_LOGIN_OTP
    if (!template || !process.env.GETGABS_API_KEY) {
      return json({ error: 'WhatsApp codes are not available right now. Use the email link instead.', unavailable: true }, 503)
    }

    const parsed = await readBoundedJsonObject(request, { maxBytes: 1024 })
    if (!parsed.ok) return json({ error: 'Invalid request' }, 400)
    const phone = normalizeIndianMobile(String(parsed.value.phone ?? ''))
    if (!phone) return json({ error: 'Please enter a valid 10-digit mobile number' }, 400)

    const [phoneOk, ipOk] = await Promise.all([
      consumeLimit(phone, 'customer_otp_send', 3, WINDOW),
      consumeLimit(getClientIp(request), 'customer_otp_send_ip', 10, WINDOW),
    ])
    if (!phoneOk || !ipOk) {
      return json({ error: 'Too many codes requested. Please wait a few minutes, or use the email link.' }, 429)
    }

    const { code, challenge } = createOtp(phone)
    const email = await emailForPhone(phone)
    if (email) {
      // Meta "authentication" templates take the code in the body and, when the
      // template has a copy-code button, again as the button's parameter.
      const withButton = process.env.GETGABS_TEMPLATE_LOGIN_OTP_BUTTON !== 'false'
      const sent = await sendGetGabsTemplate(toWhatsAppNumber(phone), {
        name: template,
        components: [
          { type: 'body', parameters: [{ type: 'text', text: code }] },
          ...(withButton
            ? [{ type: 'button', sub_type: 'url', index: 0, parameters: [{ type: 'text', text: code }] }]
            : []),
        ],
      })
      // A failed send (for example, the number is not on WhatsApp) gets the
      // same reply as an unknown number; the code screen offers the email link.
      if (!sent.ok) console.error('[otp] WhatsApp send failed')
    }

    return json({ ok: true, challenge })
  } catch {
    console.error('[otp] send failed')
    return json({ error: 'Login by WhatsApp is temporarily unavailable. Use the email link instead.', unavailable: true }, 503)
  }
}
