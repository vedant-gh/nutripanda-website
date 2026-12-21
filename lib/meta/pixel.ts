// Browser-side Meta Pixel helpers.
//
// Each tracked event is sent twice with the same event_id: once from the
// browser pixel (fbq) and once from our server via the Conversions API
// (/api/meta/event). Meta deduplicates the pair, and the server copy survives
// ad blockers and iOS tracking limits.
//
// The pixel script itself never runs on checkout, order confirmation or account
// pages (see SENSITIVE_PATHS). Events from those pages go server-side only.

import { isLiveSite } from '@/lib/utils/live-site'

type Fbq = (...args: unknown[]) => void

declare global {
  interface Window {
    fbq?: Fbq
  }
}

export const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID?.trim() || ''

export const META_SENSITIVE_PATHS = ['/checkout', '/order-confirmation', '/account']

export type MetaBrowserEventName = 'ViewContent' | 'AddToCart' | 'InitiateCheckout'

export interface MetaEventParams {
  currency?: 'INR'
  value?: number
  content_ids?: string[]
  content_type?: 'product'
  content_name?: string
  num_items?: number
}

export function isMetaSensitivePath(pathname: string): boolean {
  return META_SENSITIVE_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  )
}

function newEventId(eventName: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
  return `${eventName.toLowerCase()}_${random}`
}

function sendToServer(eventName: MetaBrowserEventName, eventId: string, params: MetaEventParams) {
  try {
    const body = JSON.stringify({
      event_name: eventName,
      event_id: eventId,
      source_url: window.location.href.split('#')[0],
      custom_data: params,
    })
    // keepalive lets the request finish even if the user navigates away.
    void fetch('/api/meta/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'same-origin',
    }).catch(() => {})
  } catch {
    // Tracking must never affect the shopping flow.
  }
}

export function trackMetaEvent(eventName: MetaBrowserEventName, params: MetaEventParams) {
  if (!isLiveSite() || !META_PIXEL_ID) return
  const eventId = newEventId(eventName)

  if (!isMetaSensitivePath(window.location.pathname) && typeof window.fbq === 'function') {
    try {
      window.fbq('track', eventName, params, { eventID: eventId })
    } catch {
      // ignore
    }
  }

  sendToServer(eventName, eventId, params)
}
