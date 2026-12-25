// Pure helpers for Razorpay Magic Checkout. No network or database access, so
// they can be unit tested directly.

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

/** Note on every Magic order we create, so webhooks can tell them apart. */
export const MAGIC_NOTE_FLAG = 'np_magic'
/** Note holding the cart as `productId:qty,productId:qty`. */
export const MAGIC_NOTE_CART = 'np_cart'
/** Cash on delivery is limited to this many packs per order. */
export const MAGIC_COD_MAX_UNITS = 3

export interface MagicCartLine {
  productId: string
  quantity: number
}

export function encodeMagicCart(lines: MagicCartLine[]): string {
  const value = lines.map((line) => `${line.productId}:${line.quantity}`).join(',')
  if (value.length > 256) throw new Error('Cart is too large for Magic Checkout')
  return value
}

/** Parses the cart note written by encodeMagicCart. Returns null when it is not ours. */
export function decodeMagicCart(value: unknown): MagicCartLine[] | null {
  if (typeof value !== 'string' || !value || value.length > 256) return null
  const lines: MagicCartLine[] = []
  const seen = new Set<string>()
  for (const part of value.split(',')) {
    const [productId, rawQuantity, extra] = part.split(':')
    const quantity = Number(rawQuantity)
    if (
      extra !== undefined
      || !UUID_PATTERN.test(productId ?? '')
      || !Number.isInteger(quantity)
      || quantity < 1
      || quantity > 6
      || seen.has(productId)
    ) {
      return null
    }
    seen.add(productId)
    lines.push({ productId, quantity })
  }
  const units = lines.reduce((sum, line) => sum + line.quantity, 0)
  return lines.length > 0 && units <= 6 ? lines : null
}

/** A receipt id (max 40 chars) that we can search Razorpay orders by. */
export function createMagicReceipt(random: string): string {
  const clean = random.replace(/[^a-z0-9]/gi, '').slice(0, 20)
  return `npm_${Date.now().toString(36)}_${clean}`.slice(0, 40)
}

export function isMagicReceipt(value: unknown): value is string {
  return typeof value === 'string' && /^npm_[a-z0-9]{6,12}_[A-Za-z0-9]{8,20}$/.test(value)
}

/** Last 10 digits of an Indian mobile number, or null. */
export function normalizeMagicPhone(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const digits = value.replace(/\D/g, '')
  const local = digits.length === 12 && digits.startsWith('91')
    ? digits.slice(2)
    : digits.length === 11 && digits.startsWith('0')
      ? digits.slice(1)
      : digits
  return /^[6-9]\d{9}$/.test(local) ? local : null
}

const STATE_CODES: Record<string, string> = {
  AN: 'Andaman and Nicobar Islands', AP: 'Andhra Pradesh', AR: 'Arunachal Pradesh',
  AS: 'Assam', BR: 'Bihar', CH: 'Chandigarh', CT: 'Chhattisgarh', CG: 'Chhattisgarh',
  DN: 'Dadra and Nagar Haveli and Daman and Diu', DD: 'Dadra and Nagar Haveli and Daman and Diu',
  DL: 'Delhi', GA: 'Goa', GJ: 'Gujarat', HR: 'Haryana', HP: 'Himachal Pradesh',
  JK: 'Jammu and Kashmir', JH: 'Jharkhand', KA: 'Karnataka', KL: 'Kerala', LA: 'Ladakh',
  LD: 'Lakshadweep', MP: 'Madhya Pradesh', MH: 'Maharashtra', MN: 'Manipur',
  ML: 'Meghalaya', MZ: 'Mizoram', NL: 'Nagaland', OR: 'Odisha', OD: 'Odisha',
  PY: 'Puducherry', PB: 'Punjab', RJ: 'Rajasthan', SK: 'Sikkim', TN: 'Tamil Nadu',
  TG: 'Telangana', TS: 'Telangana', TR: 'Tripura', UP: 'Uttar Pradesh',
  UT: 'Uttarakhand', UK: 'Uttarakhand', WB: 'West Bengal',
}

/** Razorpay may send a state code ("RJ") or a name; orders store the name. */
export function magicStateName(value: unknown): string {
  if (typeof value !== 'string') return ''
  const trimmed = value.trim()
  return STATE_CODES[trimmed.toUpperCase()] ?? trimmed
}

/**
 * Value of a coupon on top of the combo saving. Magic Checkout already shows the
 * combo inside the item total, so a promotion carries only the extra amount.
 */
export function promotionValue(totalDiscount: number, combo: number): number {
  return Math.max(0, totalDiscount - combo)
}
