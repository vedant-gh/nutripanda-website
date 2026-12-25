// Combo pricing: every 2 packs in the cart count as one combo and get ₹50 off.
// Applied before coupons, so a coupon's minimum is checked against the combo price.
// Shared by the storefront and the order routes so the shown and charged totals match.

/** Saving per combo of 2 packs, in paise. */
export const COMBO_SAVING = 5000

export function comboCount(totalQuantity: number): number {
  return Math.floor(Math.max(0, totalQuantity) / 2)
}

/** Combo discount in paise for a cart with this many packs. */
export function comboDiscount(totalQuantity: number): number {
  return comboCount(totalQuantity) * COMBO_SAVING
}
