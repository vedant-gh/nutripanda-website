"use client";

import { comboDiscount } from "@/lib/utils/combo";
import { computePublicCouponDiscount, getActivePublicCoupons } from "@/lib/utils/coupons";

export const EXIT_OFFER_ENABLED = process.env.NEXT_PUBLIC_EXIT_OFFER === "1";
export const EXIT_OFFER_EXTRA = 5000; // ₹50, must match lib/orders/exit-offer.ts

const OFFER_KEY = "np-exit-offer";
const SHOWN_KEY = "np-exit-shown";
const COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

export interface ExitOffer {
  code: string;
  expiresAt: number;
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

/** The shopper's unexpired exit-offer code, if they have one. */
export function getActiveExitOffer(): ExitOffer | null {
  if (!EXIT_OFFER_ENABLED || typeof window === "undefined") return null;
  const offer = read<ExitOffer>(OFFER_KEY);
  return offer && offer.expiresAt > Date.now() + 15_000 ? offer : null;
}

export function saveExitOffer(offer: ExitOffer) {
  try {
    localStorage.setItem(OFFER_KEY, JSON.stringify(offer));
    window.dispatchEvent(new Event("np-exit-offer"));
  } catch {}
}

export function clearExitOffer() {
  try {
    localStorage.removeItem(OFFER_KEY);
    window.dispatchEvent(new Event("np-exit-offer"));
  } catch {}
}

export function exitOfferOnCooldown(): boolean {
  const shown = read<number>(SHOWN_KEY);
  return typeof shown === "number" && Date.now() - shown < COOLDOWN_MS;
}

export function markExitOfferShown() {
  try {
    localStorage.setItem(SHOWN_KEY, JSON.stringify(Date.now()));
  } catch {}
}

/** What the cart costs with the exit code: combo, best coupon, then ₹50 more. */
export function exitOfferTotal(subtotal: number, units: number) {
  const combo = Math.min(comboDiscount(units), subtotal);
  let best = 0;
  for (const coupon of getActivePublicCoupons()) {
    const result = computePublicCouponDiscount(coupon, subtotal - combo);
    if (result.ok && result.discount > best) best = result.discount;
  }
  const discount = Math.min(combo + best + EXIT_OFFER_EXTRA, Math.max(0, subtotal - 100));
  return { before: subtotal - combo - best, after: subtotal - discount, savingTotal: discount };
}
