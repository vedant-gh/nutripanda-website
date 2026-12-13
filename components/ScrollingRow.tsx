'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

// A row of pills that drifts sideways on its own, like a marquee, but is a
// native horizontal scroller underneath, so swiping on a phone feels normal
// (finger tracking + momentum). Tap toggles pause. Rules that keep swipes
// smooth:
//  - the script never writes scrollLeft while a finger is down or while the
//    row is still gliding from a swipe;
//  - the endless loop is re-centred only while the row is completely idle
//    (three identical copies, so the jump is invisible).

const SPEED_PX_PER_SEC = 32
const RESUME_AFTER_MS = 2000 // after the last swipe/scroll movement
const TAP_MAX_MOVE_PX = 8
const TAP_MAX_MS = 350
const COPIES = 3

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
  const posRef = useRef(0) // fractional position the auto-drift works from
  const lastWrittenRef = useRef(-1) // last scrollLeft the script set
  const lastUserScrollRef = useRef(0)
  const touchingRef = useRef(false)
  const tapRef = useRef<{ x: number; y: number; t: number } | null>(null)
  const pausedRef = useRef(false)
  const [paused, setPaused] = useState(false)

  const togglePause = () => {
    pausedRef.current = !pausedRef.current
    setPaused(pausedRef.current)
  }

  useEffect(() => {
    const el = scrollerRef.current
    const first = firstCopyRef.current
    if (!el || !first) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Start in the middle copy so there is room to swipe both ways.
    const startAt = () => {
      const w = first.offsetWidth
      if (w > 0) {
        el.scrollLeft = w
        posRef.current = w
        lastWrittenRef.current = el.scrollLeft
      }
    }
    startAt()

    // Native scroll events that the script did not cause = the visitor.
    const onScroll = () => {
      if (Math.abs(el.scrollLeft - lastWrittenRef.current) > 1) {
        lastUserScrollRef.current = performance.now()
      }
    }
    const onTouchStart = () => {
      touchingRef.current = true
      lastUserScrollRef.current = performance.now()
    }
    const onTouchEnd = () => {
      touchingRef.current = false
      lastUserScrollRef.current = performance.now()
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchEnd, { passive: true })

    let frame = 0
    let last = performance.now()

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64) / 1000
      last = now
      const w = first.offsetWidth
      const settled =
        !touchingRef.current && now - lastUserScrollRef.current > RESUME_AFTER_MS

      if (w > 0 && settled) {
        // Pick up wherever the visitor left the row.
        if (Math.abs(el.scrollLeft - lastWrittenRef.current) > 1) {
          posRef.current = el.scrollLeft
        }

        let next = posRef.current
        if (!reducedMotion && !pausedRef.current) {
          next += (reverse ? -1 : 1) * SPEED_PX_PER_SEC * dt
        }
        // Re-centre into the middle copy (identical content, so invisible).
        if (next < w * 0.5) next += w
        else if (next > w * 1.5) next -= w

        if (next !== posRef.current || Math.abs(el.scrollLeft - next) >= 1) {
          posRef.current = next
          el.scrollLeft = next
          lastWrittenRef.current = el.scrollLeft
        }
      }
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    window.addEventListener('resize', startAt)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', startAt)
      el.removeEventListener('scroll', onScroll)
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchEnd)
    }
  }, [reverse])

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-24" />

      <div
        ref={scrollerRef}
        role="region"
        aria-label={`${label}. Tap to ${paused ? 'play' : 'pause'}, swipe to scroll.`}
        tabIndex={0}
        // A tap (short, barely moving press) toggles pause; a swipe never does.
        onPointerDown={(e) => {
          tapRef.current = { x: e.clientX, y: e.clientY, t: performance.now() }
        }}
        onPointerUp={(e) => {
          const start = tapRef.current
          tapRef.current = null
          if (!start) return
          const moved = Math.hypot(e.clientX - start.x, e.clientY - start.y)
          if (moved <= TAP_MAX_MOVE_PX && performance.now() - start.t <= TAP_MAX_MS) {
            togglePause()
          }
        }}
        onPointerCancel={() => {
          tapRef.current = null
        }}
        onWheel={() => {
          lastUserScrollRef.current = performance.now()
        }}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            togglePause()
          }
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            lastUserScrollRef.current = performance.now()
          }
        }}
        className="flex cursor-pointer select-none overflow-x-auto overscroll-x-contain py-1 outline-none [-webkit-tap-highlight-color:transparent] [scrollbar-width:none] [touch-action:pan-x_pan-y] focus-visible:ring-2 focus-visible:ring-[#12BC00] [&::-webkit-scrollbar]:hidden"
      >
        {Array.from({ length: COPIES }, (_, copy) => (
          <div
            key={copy}
            ref={copy === 0 ? firstCopyRef : undefined}
            className="flex shrink-0"
            aria-hidden={copy > 0 ? true : undefined}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}
