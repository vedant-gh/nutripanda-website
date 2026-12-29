import { randomInt } from 'node:crypto'
import type { SupabaseClient } from '@supabase/supabase-js'
import { computePublicCouponDiscount, getActivePublicCoupons } from '@/lib/utils/coupons'
import { CheckoutValidationError } from '@/lib/orders/checkout-validation'

/** Extra amount the exit-intent popup gives, on top of the combo and best coupon. */
export const EXIT_OFFER_AMOUNT = 5000 // ₹50 in paise
export const EXIT_OFFER_TTL_MS = 30 * 60 * 1000
const PREFIX = 'EXTRA50-'
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function isExitOfferCode(code: string | undefined | null): code is string {
  return typeof code === 'string' && /^EXTRA50-[A-Z2-9]{6}$/.test(code.trim().toUpperCase())
}

export function createExitOfferCode(): string {
  let suffix = ''
  for (let i = 0; i < 6; i += 1) suffix += ALPHABET[randomInt(ALPHABET.length)]
  return `${PREFIX}${suffix}`
}

/** The best public coupon (PANDA150/PANDA300) the shopper qualifies for. */
export function bestPublicCouponDiscount(subtotalAfterCombo: number): number {
  let best = 0
  for (const coupon of getActivePublicCoupons()) {
    const result = computePublicCouponDiscount(coupon, subtotalAfterCombo)
    if (result.ok && result.discount > best) best = result.discount
  }
  return best
}

/**
 * Checks an exit-offer code. `ref` lets the same order re-check a code it has
 * already claimed (a payment confirmed twice by browser and webhook).
 */
export async function assertExitOfferUsable(supabase: SupabaseClient, rawCode: string, ref?: string) {
  const code = rawCode.trim().toUpperCase()
  const { data, error } = await supabase
    .from('exit_offers')
    .select('code, expires_at, used_at, used_ref')
    .eq('code', code)
    .maybeSingle()
  if (error) throw error
  if (!data) throw new CheckoutValidationError('This code is not valid')
  if (data.used_at && !(ref && data.used_ref === ref)) {
    throw new CheckoutValidationError('This code has already been used')
  }
  if (!data.used_at && new Date(data.expires_at).getTime() < Date.now()) {
    throw new CheckoutValidationError('This code has expired')
  }
  return code
}

/** Marks a code used by an order. Safe to call more than once for the same order. */
export async function claimExitOffer(
  supabase: SupabaseClient,
  code: string | undefined | null,
  ref: string,
  orderId?: string
): Promise<void> {
  if (!isExitOfferCode(code)) return
  const { error } = await supabase
    .from('exit_offers')
    .update({ used_at: new Date().toISOString(), used_ref: ref, ...(orderId ? { order_id: orderId } : {}) })
    .eq('code', code.trim().toUpperCase())
    .or(`used_at.is.null,used_ref.eq.${ref.replace(/[^A-Za-z0-9_:-]/g, '')}`)
  if (error) console.error('Could not mark exit offer used', { code, error })
}
