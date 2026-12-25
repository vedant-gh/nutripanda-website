'use client'

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import Image from 'next/image'
import dynamic from 'next/dynamic'
import { productImageAlt } from '@/lib/utils/image-alt'
import type { Box3DArt } from '@/components/product-detail/Box3D'

const Box3D = dynamic(() => import('@/components/product-detail/Box3D'), { ssr: false })

type Props = {
  name: string
  images: string[]
  /** Badges shown over the top-left corner of the photo. */
  badges?: React.ReactNode
  /** Flat print art for the 3D box, when we have it. */
  box3d?: Box3DArt
}

// Curated square gallery images fill the frame; other (portrait) shots are shown whole.
const fit = (src: string) => (src.startsWith('/assets/products/') ? 'object-cover' : 'object-contain p-4')

/**
 * Product photo gallery.
 * Phones: swipe left/right (native scroll snap), dots show where you are, tap opens full screen.
 * Desktop: arrows, thumbnails, click a photo to zoom in, click again to zoom out.
 */
export default function ProductGallery({ name, images, badges, box3d }: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null)
  const [lightbox, setLightbox] = useState<number | null>(null)
  const [show3d, setShow3d] = useState(false)
  const count = images.length

  const goTo = useCallback(
    (i: number, smooth = true) => {
      const track = trackRef.current
      if (!track || count === 0) return
      const next = (i + count) % count
      setZoom(null)
      track.scrollTo({ left: next * track.clientWidth, behavior: smooth ? 'smooth' : 'auto' })
      setIndex(next)
    },
    [count],
  )

  // Keep the dots in step with a swipe.
  function onScroll() {
    const track = trackRef.current
    if (!track) return
    const i = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1))
    if (i !== index) {
      setIndex(i)
      setZoom(null)
    }
  }

  // Stay on the same photo when the window is resized.
  useEffect(() => {
    function onResize() {
      const track = trackRef.current
      if (track) track.scrollTo({ left: index * track.clientWidth })
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [index])

  function point(e: MouseEvent<HTMLElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }
  }

  function onPhotoClick(e: MouseEvent<HTMLElement>, i: number) {
    const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
    if (coarse) {
      setLightbox(i)
      return
    }
    setZoom(zoom ? null : point(e))
  }

  if (count === 0) {
    return <div className="aspect-square rounded-lg border-[1.5px] border-[#121212] bg-[#f6f4ee]" />
  }

  return (
    <div className="min-w-0">
      <div className="relative">
        <div
          ref={trackRef}
          onScroll={onScroll}
          className={`flex aspect-square snap-x snap-mandatory overflow-y-hidden rounded-lg border-[1.5px] border-[#121212] bg-[#f6f4ee] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${zoom ? 'overflow-x-hidden' : 'overflow-x-auto'}`}
          aria-roledescription="carousel"
          aria-label={`${name} photos`}
        >
          {images.map((src, i) => (
            <div
              key={src + i}
              className={`relative h-full w-full flex-none snap-center snap-always overflow-hidden ${i === index && zoom ? 'cursor-zoom-out' : 'cursor-zoom-in'}`}
              onClick={(e) => onPhotoClick(e, i)}
              onMouseMove={(e) => zoom && i === index && setZoom(point(e))}
              onMouseLeave={() => setZoom(null)}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
            >
              <Image
                src={src}
                alt={productImageAlt(name, src, i)}
                fill
                className={`${fit(src)} transition-transform duration-200 ease-out`}
                style={
                  i === index && zoom
                    ? { transform: 'scale(2.2)', transformOrigin: `${zoom.x}% ${zoom.y}%` }
                    : undefined
                }
                sizes="(max-width: 1024px) 100vw, 620px"
                priority={i === 0}
                loading={i === 0 ? undefined : 'lazy'}
              />
            </div>
          ))}
        </div>

        {badges && <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">{badges}</div>}

        {box3d && (
          <button
            type="button"
            onClick={() => setShow3d(true)}
            className="absolute right-3 top-3 flex min-h-[44px] items-center gap-2 rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7] px-4 text-[13px] font-extrabold uppercase tracking-[0.08em] hover:bg-[#c8f25a]"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="#12BC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="M12 2 3 7v10l9 5 9-5V7z" /><path d="M3 7l9 5 9-5M12 12v10" /></svg>
            View in 3D
          </button>
        )}

        {/* Dots over the bottom edge of the photo, like most shopping apps */}
        {count > 1 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full bg-[#fff8e7]/85 px-2.5 py-1.5 backdrop-blur-sm">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show photo ${i + 1}`}
                  aria-current={i === index}
                  className="flex h-4 items-center"
                >
                  <span className={`block h-1.5 rounded-full transition-all ${i === index ? 'w-5 bg-[#121212]' : 'w-1.5 bg-[#121212]/35'}`} />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Arrows on bigger screens; phones swipe */}
        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7] hover:bg-[#c8f25a] sm:flex"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#fff8e7] hover:bg-[#c8f25a] sm:flex"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden><path d="m9 18 6-6-6-6" /></svg>
            </button>
          </>
        )}
      </div>

      <p className="mt-2 text-center text-[12px] text-[#555] sm:hidden">Swipe for more · tap to zoom</p>

      {/* Thumbnails on bigger screens */}
      {count > 1 && (
        <div className="mt-3 hidden gap-2 overflow-x-auto pb-1 sm:flex">
          {images.map((src, i) => (
            <button
              key={src + i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${productImageAlt(name, src, i)}`}
              aria-current={i === index}
              className={`relative h-[72px] w-[72px] flex-shrink-0 overflow-hidden rounded-md border-2 ${i === index ? 'border-[#121212]' : 'border-transparent opacity-80 hover:opacity-100'}`}
            >
              <Image src={src} alt="" fill className={fit(src) === 'object-cover' ? 'object-cover' : 'object-contain p-1'} sizes="72px" />
            </button>
          ))}
        </div>
      )}

      {show3d && box3d && (
        <div className="fixed inset-0 z-[60] flex flex-col bg-[#fff8e7]" role="dialog" aria-modal="true" aria-label={`${name} 3D view`}>
          <div className="flex items-center justify-between px-4 py-3">
            <span className="text-[14px] font-semibold">Drag to turn the box</span>
            <button
              type="button"
              onClick={() => setShow3d(false)}
              aria-label="Close 3D view"
              className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-white"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>
          <Box3D art={box3d} className="mx-auto w-full max-w-[900px] flex-1" />
          <p className="py-3 text-center text-[12px] text-[#555]">Built from the box&apos;s print file. Pinch or scroll to zoom.</p>
        </div>
      )}

      {lightbox !== null && (
        <Lightbox name={name} images={images} start={lightbox} onClose={(i) => { setLightbox(null); goTo(i, false) }} />
      )}
    </div>
  )
}

/** Full-screen viewer for phones: swipe between photos, pinch to zoom. */
function Lightbox({ name, images, start, onClose }: { name: string; images: string[]; start: number; onClose: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(start)

  useEffect(() => {
    const el = ref.current
    if (el) el.scrollTo({ left: start * el.clientWidth })
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose(i)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#fff8e7]" role="dialog" aria-modal="true" aria-label={`${name} photos, full screen`}>
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-[14px] font-semibold">{i + 1} / {images.length}</span>
        <button
          type="button"
          onClick={() => onClose(i)}
          aria-label="Close"
          className="flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-white"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" className="h-5 w-5" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <div
        ref={ref}
        onScroll={(e) => setI(Math.round(e.currentTarget.scrollLeft / Math.max(e.currentTarget.clientWidth, 1)))}
        className="flex flex-1 snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((src, k) => (
          <div key={src + k} className="relative h-full w-full flex-none snap-center [touch-action:pan-x_pinch-zoom]">
            <Image src={src} alt={productImageAlt(name, src, k)} fill className="object-contain" sizes="100vw" />
          </div>
        ))}
      </div>
      <p className="py-3 text-center text-[12px] text-[#555]">Pinch to zoom · swipe for more</p>
    </div>
  )
}
