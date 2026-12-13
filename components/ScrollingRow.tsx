'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// A row of pills that drifts sideways on its own, like a marquee, but is a
// real horizontal scroller underneath: visitors can swipe or scroll it by
// hand, and tap it to pause or restart the movement. It loops endlessly in
// both the automatic and the manual direction.

const SPEED_PX_PER_SEC = 32
const RESUME_AFTER_MS = 2500

export default function ScrollingRow({
  children,
  reverse = false,
  label,
}: {
  children: ReactNode
  reverse?: boolean
  label: string
}) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const firstCopyRef = useRef<HTMLDivElement>(null)
  const posRef = useRef(0)
  const lastInteractionRef = useRef(0)
  const touchingRef = useRef(false)
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)

  useEffect(() => {
    pausedRef.current = paused
  }, [paused])

  useEffect(() => {
    const el = scrollerRef.current
    const first = firstCopyRef.current
    if (!el || !first) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Start the reverse row half-way so it has room to move right.
    if (reverse) {
      posRef.current = first.offsetWidth
      el.scrollLeft = posRef.current
    }

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const half = first.offsetWidth
      const idle =
        !touchingRef.current && now - lastInteractionRef.current > RESUME_AFTER_MS

      if (!reducedMotion && !pausedRef.current && idle && half > 0) {
        let next = posRef.current + (reverse ? -1 : 1) * SPEED_PX_PER_SEC * dt
        if (next >= half) next -= half
        if (next <= 0) next += half
        posRef.current = next
        el.scrollLeft = next
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reverse])

  // Keep the loop seamless when the visitor scrolls by hand.
  const handleScroll = () => {
    const el = scrollerRef.current
    const first = firstCopyRef.current
    if (!el || !first) return
    const half = first.offsetWidth
    const userIsScrolling =
      touchingRef.current || performance.now() - lastInteractionRef.current <= RESUME_AFTER_MS
    if (!userIsScrolling) return
    if (half > 0 && el.scrollLeft >= half) el.scrollLeft -= half
    else if (half > 0 && el.scrollLeft <= 0) el.scrollLeft += half
    posRef.current = el.scrollLeft
  }

  const markInteraction = () => {
    lastInteractionRef.current = performance.now()
    if (scrollerRef.current) posRef.current = scrollerRef.current.scrollLeft
  }

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-24" />

      <div
        ref={scrollerRef}
        role="region"
        aria-label={`${label}. Tap to ${paused ? 'play' : 'pause'}, swipe to scroll.`}
        tabIndex={0}
        onScroll={handleScroll}
        onWheel={markInteraction}
        onPointerDown={markInteraction}
        onTouchStart={() => {
          touchingRef.current = true
          markInteraction()
        }}
        onTouchEnd={() => {
          touchingRef.current = false
          markInteraction()
        }}
        onClick={() => setPaused((p) => !p)}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            setPaused((p) => !p)
          }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') markInteraction()
        }}
        className="flex cursor-pointer overflow-x-auto overscroll-x-contain py-1 outline-none [scrollbar-width:none] focus-visible:ring-2 focus-visible:ring-[#12BC00] [&::-webkit-scrollbar]:hidden"
      >
        <div ref={firstCopyRef} className="flex shrink-0">
          {children}
        </div>
        <div className="flex shrink-0" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}
