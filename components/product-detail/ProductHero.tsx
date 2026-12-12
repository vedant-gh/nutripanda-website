'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import Image from 'next/image'
import { useCartStore } from '@/lib/cart/store'
import { formatPrice } from '@/lib/utils/format'
import type { Product } from '@/types/supabase'
import toast from 'react-hot-toast'
import { Minus, Plus } from 'lucide-react'

const TINT_MAP: Record<string, string> = {
  orange: 'from-orange-50 via-white to-orange-50/40',
  green: 'from-green-50 via-white to-green-50/40',
  purple: 'from-purple-50 via-white to-purple-50/40',
  yellow: 'from-yellow-50 via-white to-yellow-50/40',
  pink: 'from-pink-50 via-white to-pink-50/40',
  blue: 'from-blue-50 via-white to-blue-50/40',
}

const ACCENT_BG: Record<string, string> = {
  orange: 'bg-product-orange',
  green: 'bg-product-green',
  purple: 'bg-product-purple',
  yellow: 'bg-product-yellow',
  pink: 'bg-product-pink',
  blue: 'bg-product-blue',
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className="h-4 w-4 shrink-0"
      stroke="#12BC00"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

export default function ProductHero({ product }: { product: Product }) {
  const images = product.images?.length ? product.images : []
  const [selectedImage, setSelectedImage] = useState(0)
  const [quantity, setQuantity] = useState(1)
  const [zoomOrigin, setZoomOrigin] = useState<{ x: number; y: number } | null>(null)
  const { addItem, openCart } = useCartStore()
  // Sticky mobile Add to Cart bar: shown once the main button scrolls away.
  const mainCtaRef = useRef<HTMLButtonElement>(null)
  const [showStickyCta, setShowStickyCta] = useState(false)

  useEffect(() => {
    const el = mainCtaRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyCta(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { threshold: 0 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const isComingSoon = product.is_coming_soon
  const outOfStock = product.inventory_count <= 0
  const tint = TINT_MAP[product.color_theme ?? ''] ?? 'from-gray-50 via-white to-gray-50/40'
  const accentBg = ACCENT_BG[product.color_theme ?? ''] ?? 'bg-brand-green'
  const url = images[selectedImage]
  const hasImage = !!url && !url.includes('placehold.co')

  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price

  // Pack size: gummies per pack = gummies per serving × servings per container.
  const servingsPerContainer = product.nutrition_facts?.servingsPerContainer
  const perServing = parseInt(product.nutrition_facts?.servingSize ?? '', 10)
  const gummiesPerPack =
    servingsPerContainer && perServing ? servingsPerContainer * perServing : null

  function handleAddToCart() {
    if (outOfStock) return
    addItem(product, quantity)
    openCart()
    toast.success(`${product.name} added to cart`)
  }

  // Track cursor as % of the frame so we can zoom into that point on hover.
  function handleZoomMove(e: MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    setZoomOrigin({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }

  // Step through the gallery with the prev/next arrows (wraps around).
  function goToImage(delta: number) {
    if (images.length <= 1) return
    setZoomOrigin(null)
    setSelectedImage((i) => (i + delta + images.length) % images.length)
  }

  return (
    <section className={`bg-gradient-to-br ${tint}`}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Image gallery */}
          <div>
            <div
              className={`relative aspect-square overflow-hidden rounded-2xl border border-gray-200 bg-white ${
                hasImage ? 'cursor-zoom-in' : ''
              }`}
              onMouseMove={hasImage ? handleZoomMove : undefined}
              onMouseLeave={() => setZoomOrigin(null)}
            >
              {hasImage ? (
                <Image
                  src={url!}
                  alt={product.name}
                  fill
                  className="object-contain p-6 transition-transform duration-200 ease-out"
                  style={{
                    transform: zoomOrigin ? 'scale(2.2)' : 'scale(1)',
                    transformOrigin: zoomOrigin
                      ? `${zoomOrigin.x}% ${zoomOrigin.y}%`
                      : 'center',
                  }}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span className={`flex h-16 w-16 items-center justify-center rounded-full ${accentBg} text-white shadow-sm`}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                  </span>
                </div>
              )}
              <div className="absolute left-4 top-4 flex flex-col items-start gap-1.5">
                {isComingSoon && (
                  <span className={`rounded-full ${accentBg} px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white`}>
                    Coming Soon
                  </span>
                )}
                {!isComingSoon && hasDiscount && (
                  <span className="rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold tracking-wide text-white">
                    {Math.round(
                      ((product.compare_at_price! - product.price) /
                        product.compare_at_price!) *
                        100,
                    )}
                    % OFF
                  </span>
                )}
                {!isComingSoon && outOfStock && (
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold tracking-wide text-gray-900 ring-1 ring-gray-200">
                    Out of stock
                  </span>
                )}
              </div>

              {hasImage && images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => goToImage(-1)}
                    onMouseMove={(e) => e.stopPropagation()}
                    aria-label="Previous image"
                    className="absolute left-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 ring-1 ring-gray-200 transition-colors hover:bg-gray-50 sm:left-3"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => goToImage(1)}
                    onMouseMove={(e) => e.stopPropagation()}
                    aria-label="Next image"
                    className="absolute right-2 top-1/2 z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 ring-1 ring-gray-200 transition-colors hover:bg-gray-50 sm:right-3"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                  <span className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-gray-900/70 px-2.5 py-0.5 text-[11px] font-medium text-white sm:bottom-3">
                    {selectedImage + 1} / {images.length}
                  </span>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto">
                {images.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedImage(i)}
                    className={`relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                      i === selectedImage ? 'border-gray-900' : 'border-transparent'
                    }`}
                  >
                    <Image
                      src={img}
                      alt={`${product.name} ${i + 1}`}
                      fill
                      className="bg-white object-contain p-1"
                      sizes="64px"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product info */}
          <div className="flex flex-col justify-center">
            {/* Tags */}
            <div className="mb-4 flex w-max items-center gap-2">
              {isComingSoon && (
                <span className={`inline-flex items-center rounded-full ${accentBg} px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white`}>
                  Coming Soon
                </span>
              )}
              <span className="inline-flex items-center rounded-full bg-[#DCFDCC] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-gray-800">
                Made in India
              </span>
            </div>

            <h1 className="font-heading text-3xl font-bold leading-[1.1] tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              {product.name}
            </h1>

            {product.price > 0 && (
              <div className="mt-4 flex items-baseline gap-3">
                <span className="text-2xl font-bold text-gray-900 sm:text-3xl">
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <span className="text-base text-gray-400 line-through sm:text-lg">
                    {formatPrice(product.compare_at_price!)}
                  </span>
                )}
                {!isComingSoon && hasDiscount && (
                  <span className="rounded-full bg-[#DCFDCC] px-2.5 py-0.5 text-xs font-semibold text-gray-800">
                    Save {formatPrice(product.compare_at_price! - product.price)}
                  </span>
                )}
              </div>
            )}

            {gummiesPerPack && (
              <p className="mt-4 inline-flex w-max items-center gap-2 text-sm font-medium text-gray-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 shrink-0"
                  stroke="#12BC00"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="M3 9h18v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" />
                  <path d="m3 9 2.45-4.9A2 2 0 0 1 7.24 3h9.52a2 2 0 0 1 1.8 1.1L21 9" />
                  <path d="M12 3v6" />
                </svg>
                {gummiesPerPack} gummies per pack
                {servingsPerContainer ? ` · ${servingsPerContainer} servings` : ''}
              </p>
            )}

            {product.short_description && (
              <p className="mt-5 text-base leading-relaxed text-gray-500 sm:text-lg">
                {product.short_description}
              </p>
            )}

            {product.description && (
              <p className="mt-3 text-sm leading-relaxed text-gray-500">
                {product.description}
              </p>
            )}

            {/* Bullet trust points */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              {['No Added Sugar', '100% Vegan', 'FSSAI Licensed'].map((point) => (
                <div key={point} className="flex items-center gap-2">
                  <CheckIcon />
                  <span className="text-sm font-medium text-gray-600">{point}</span>
                </div>
              ))}
            </div>

            {/* Coming soon — no purchase yet */}
            {isComingSoon ? (
              <div className="mt-8 border-t border-gray-200 pt-6">
                <button
                  type="button"
                  disabled
                  className="w-full cursor-not-allowed rounded-full bg-gray-900 px-8 py-3.5 text-sm font-semibold text-white opacity-90 sm:text-base"
                >
                  Coming Soon
                </button>
                <p className="mt-3 text-sm text-gray-500">
                  This flavour is launching soon. Check back shortly to order it here.
                </p>
              </div>
            ) : (
            /* Quantity selector + Add to Cart */
            <div className="mt-8 border-t border-gray-200 pt-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={outOfStock || quantity <= 1}
                    className="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Decrease quantity"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="w-10 text-center text-base font-semibold text-gray-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(q + 1, product.inventory_count))
                    }
                    disabled={outOfStock || quantity >= product.inventory_count}
                    className="flex h-12 w-12 items-center justify-center rounded-lg border border-gray-300 bg-white text-gray-600 transition-colors hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                    aria-label="Increase quantity"
                  >
                    <Plus size={16} />
                  </button>
                </div>

                <button
                  ref={mainCtaRef}
                  type="button"
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  className="flex-1 rounded-full bg-[#12BC00] px-8 py-3.5 text-sm font-semibold text-white transition-all hover:bg-[#0fa600] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed sm:text-base"
                >
                  {outOfStock ? 'Out of Stock' : 'Add to Cart'}
                </button>
              </div>

              {!outOfStock && product.inventory_count <= 10 && (
                <p className="mt-3 text-sm font-medium text-orange-600">
                  Only {product.inventory_count} left in stock
                </p>
              )}

              {/* Delivery estimate (from the shipping policy) */}
              <p className="mt-4 flex items-start gap-2 text-sm text-gray-600">
                <svg viewBox="0 0 24 24" fill="none" className="mt-0.5 h-4 w-4 shrink-0" stroke="#12BC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
                  <path d="M15 18H9" />
                  <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
                  <circle cx="17" cy="18" r="2" />
                  <circle cx="7" cy="18" r="2" />
                </svg>
                <span>
                  Ships in 1–2 business days, delivered 4–7 business days after dispatch.
                  Free delivery on prepaid orders.
                </span>
              </p>

              {/* Trust strip */}
              <ul className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  { title: 'Lab report on pack', body: 'Scan the QR for your batch' },
                  { title: 'Doses printed', body: 'Exact mg per serving' },
                  { title: 'Free replacement', body: 'If it arrives damaged or wrong' },
                ].map((point) => (
                  <li key={point.title} className="rounded-xl border border-gray-200 bg-white/70 px-3 py-2.5">
                    <p className="text-sm font-semibold text-gray-900">{point.title}</p>
                    <p className="text-xs text-gray-500">{point.body}</p>
                  </li>
                ))}
              </ul>
              <a
                href="#how-we-test"
                className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-gray-900 underline-offset-4 hover:underline"
              >
                How we test every batch &darr;
              </a>
            </div>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Add to Cart — mobile only */}
      {!isComingSoon && !outOfStock && (
        <div
          className={`fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-white/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 lg:hidden ${
            showStickyCta ? 'translate-y-0' : 'pointer-events-none translate-y-full'
          }`}
          aria-hidden={!showStickyCta}
        >
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-gray-900">{product.name}</p>
              <p className="text-sm text-gray-600">{formatPrice(product.price)}</p>
            </div>
            <button
              type="button"
              onClick={handleAddToCart}
              tabIndex={showStickyCta ? 0 : -1}
              className="min-h-[48px] shrink-0 rounded-full bg-[#12BC00] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#0fa600] active:scale-[0.98]"
            >
              Add to Cart
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
