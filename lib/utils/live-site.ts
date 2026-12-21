import { useSyncExternalStore } from 'react'

const LIVE_HOSTS = ['nutripanda.in', 'www.nutripanda.in']

/**
 * True only on the real shop. Netlify previews and local builds must not send
 * analytics: before this check, preview visits made up most of the recordings.
 */
export function isLiveSite(): boolean {
  return typeof window !== 'undefined' && LIVE_HOSTS.includes(window.location.hostname)
}

const subscribe = () => () => {}

/** Hydration-safe version for components: false on the server, then the real value. */
export function useIsLiveSite(): boolean {
  return useSyncExternalStore(subscribe, isLiveSite, () => false)
}
