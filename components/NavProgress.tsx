'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'

// Thin green bar at the very top that starts the instant a visitor taps an
// internal link and finishes when the next page has rendered. It runs in the
// browser only, so it appears even on a slow connection where nothing has been
// preloaded yet (route loading screens need the server; this does not).
export default function NavProgress() {
  const pathname = usePathname()
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle')
  const timer = useRef<number | null>(null)

  // Page changed: finish the bar, then hide it.
  useEffect(() => {
    if (timer.current) window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setState((s) => (s === 'loading' ? 'done' : s))
      timer.current = window.setTimeout(() => setState('idle'), 350)
    }, 0)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [pathname])

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null
      if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return
      const url = new URL(a.href, window.location.href)
      if (url.origin !== window.location.origin) return
      // Same page (or just a #section jump): nothing to wait for.
      if (url.pathname === window.location.pathname && url.search === window.location.search) return
      setState('loading')
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  if (state === 'idle') return null
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[200] h-[3px]"
    >
      <div
        className={`h-full bg-[#0b7a00] ${
          state === 'loading'
            ? 'w-[85%] motion-safe:animate-[np-progress_2.5s_cubic-bezier(.1,.6,.2,1)_forwards]'
            : 'w-full opacity-0 transition-opacity duration-300'
        }`}
      />
    </div>
  )
}
