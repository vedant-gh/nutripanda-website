'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { useMagnetic } from '@/lib/motion/hooks'
import { useProgressAction } from '@/lib/motion/useProgressAction'
import Link from 'next/link'
import { whatsappLink } from '@/lib/contact'
import { productExtras, formatRupees } from '@/components/home/product-extras'
import { trackAddToCart } from '@/lib/posthog/events'
import { getActivePublicCoupons } from '@/lib/utils/coupons'
import { COMBO_SAVING } from '@/lib/utils/combo'
import { useCartStore } from '@/lib/cart/store'
import { formatPrice } from '@/lib/utils/format'
import ProductGallery from '@/components/product-detail/ProductGallery'
import { BOX_3D } from '@/components/product-detail/Box3D'
import type { Product, ReviewSummary } from '@/types/supabase'
import { Stars } from '@/components/product-detail/ProductReviews'
import toast from 'react-hot-toast'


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

export default function ProductHero({
  product,
  reviewSummary,
}: {
  product: Product
  reviewSummary?: ReviewSummary
}) {
  const images = product.images?.length ? product.images : []
  const [packs, setPacks] = useState<1 | 2>(1)
  const [pin, setPin] = useState('')
  const [pinMsg, setPinMsg] = useState<string | null>(null)
  const { addItem, openCart } = useCartStore()

  const isComingSoon = product.is_coming_soon
  const outOfStock = product.inventory_count <= 0
  const hasImage = images.length > 0 && !images[0].includes('placehold.co')

  const hasDiscount =
    product.compare_at_price && product.compare_at_price > product.price

  // Pack size: gummies per pack = gummies per serving × servings per container.
  const servingsPerContainer = product.nutrition_facts?.servingsPerContainer
  const perServing = parseInt(product.nutrition_facts?.servingSize ?? '', 10)
  const gummiesPerPack =
    servingsPerContainer && perServing ? servingsPerContainer * perServing : null

  const extras = productExtras(product)
  const coupons = getActivePublicCoupons()
  const buyRef = useRef<HTMLDivElement>(null)
  const [showSticky, setShowSticky] = useState(false)

  // Show the sticky phone bar once the main Add to Cart has scrolled away.
  useEffect(() => {
    function onScroll() {
      const el = buyRef.current
      if (!el) return
      // Hide again once the footer comes up, so the bar never covers it.
      const footer = document.querySelector('footer')
      const footerInView = footer ? footer.getBoundingClientRect().top < window.innerHeight - 80 : false
      setShowSticky(el.getBoundingClientRect().bottom < 0 && !footerInView)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const addMagnet = useMagnetic<HTMLButtonElement>()
  const addProgress = useProgressAction()

  function handleAddToCart(qty: number = packs) {
    if (outOfStock) return
    addItem(product, qty)
    openCart()
    toast.success(`${product.name} added to cart`)
    trackAddToCart({
      product_id: product.id,
      product_name: product.name,
      price: product.price,
      quantity: qty,
      color_theme: product.color_theme,
    })
  }

  return (
    <section className="px-4 pb-14 pt-2 sm:px-6 sm:pb-20">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-14">
        {/* Gallery */}
        <ProductGallery
          name={product.name}
          images={hasImage ? images : []}
          box3d={BOX_3D[extras.kind]}
          badges={
            <>
              {isComingSoon && (
                <span className="rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#fff8e7]">Coming soon</span>
              )}
              {!isComingSoon && hasDiscount && (
                <span className="rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#c8f25a]">
                  {Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100)}% off
                </span>
              )}
              {!isComingSoon && outOfStock && (
                <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#121212] ring-1 ring-[#121212]">Out of stock</span>
              )}
            </>
          }
        />

        {/* Info */}
        <div className="flex min-w-0 flex-col">
          <div className="flex flex-wrap gap-2">
            {extras.badge && (
              <span className="rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#c8f25a]">{extras.badge}</span>
            )}
            <span className="rounded-full border border-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em]">Lab tested every batch</span>
          </div>

          <h1 className="np-display mt-4 text-[44px] sm:text-[60px] lg:text-[68px]">{product.name}</h1>

          {!isComingSoon && (
            <a href="#reviews" className="mt-3 inline-flex min-h-[32px] w-max items-center gap-2 text-[14px]">
              {reviewSummary && reviewSummary.count > 0 ? (
                <>
                  <Stars value={reviewSummary.average} />
                  <span className="font-bold">{reviewSummary.average.toFixed(1)}</span>
                  <span className="underline underline-offset-4">
                    ({reviewSummary.count} {reviewSummary.count === 1 ? 'review' : 'reviews'})
                  </span>
                </>
              ) : (
                <span className="font-semibold underline underline-offset-4">Be the first to review</span>
              )}
            </a>
          )}

          {(extras.line || product.short_description) && (
            <p className="mt-3 text-[17px] leading-relaxed text-[#3d3d3d]">{extras.line ?? product.short_description}</p>
          )}

          {product.price > 0 && (
            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <span className="text-[13px] font-semibold uppercase tracking-[0.06em] text-[#555]">MRP</span>
              <span className="np-num text-[34px] leading-none">{formatRupees(product.price)}</span>
              {hasDiscount && (
                <span className="text-[17px] text-[#666] line-through">{formatPrice(product.compare_at_price!)}</span>
              )}
              {!isComingSoon && hasDiscount && (
                <span className="rounded-full bg-[#c8f25a] px-2.5 py-0.5 text-[12px] font-bold">Save {formatPrice(product.compare_at_price! - product.price)}</span>
              )}
              <span className="text-[13px] text-[#555]">(Inclusive of all taxes)</span>
            </div>
          )}

          {extras.taste && (
            <p className="mt-2 text-[14px] text-[#3d3d3d]">
              <span className="font-bold">Tastes like:</span> {extras.taste}
            </p>
          )}

          {extras.forTags.length > 0 && (
            <div className="mt-4">
              <p className="text-[13px] font-bold uppercase tracking-[0.06em]">Made for</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {extras.forTags.map((t) => (
                  <li key={t} className="rounded-full border-[1.5px] border-[#121212] bg-white px-3 py-1.5 text-[13px] font-semibold">{t}</li>
                ))}
              </ul>
            </div>
          )}

          {gummiesPerPack && (
            <p className="mt-3 text-[14px] font-semibold text-[#3d3d3d]">
              {gummiesPerPack} gummies per pack{servingsPerContainer ? ` · ${servingsPerContainer} servings` : ''} · 2 a day
            </p>
          )}

          {extras.doses.length > 0 && (
            <div className="mt-5 grid grid-cols-3 gap-2.5">
              {extras.doses.map((d) => (
                <div key={d.label} className="rounded-md border-[1.5px] border-[#121212] bg-white p-3">
                  <div className="np-num text-[20px] leading-tight sm:text-[24px]">{d.amount || '✓'}</div>
                  <div className="text-[12px] font-semibold sm:text-[13px]">{d.label}</div>
                </div>
              ))}
            </div>
          )}

          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {['No added sugar', '100% vegan', 'FSSAI licensed'].map((point) => (
              <li key={point} className="flex items-center gap-1.5 text-[14px] font-semibold">
                <CheckIcon />
                {point}
              </li>
            ))}
          </ul>

          {isComingSoon ? (
            <div className="mt-7 border-t-[1.5px] border-[#121212] pt-6">
              <button type="button" disabled className="min-h-[54px] w-full cursor-not-allowed rounded-full bg-[#121212] px-8 text-[14px] font-extrabold uppercase tracking-[0.1em] text-[#fff8e7] opacity-90">
                Coming soon
              </button>
              <p className="mt-3 text-[14px] text-[#555]">This one is launching soon. Check back shortly to order it here.</p>
            </div>
          ) : (
            <div ref={buyRef} className="mt-7 border-t-[1.5px] border-[#121212] pt-6">
              <p className="text-[13px] font-bold uppercase tracking-[0.06em]">Choose your pack</p>
              <div className="relative mt-2 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Pack size">
                {/* Tab pill glide: one highlight slides between the pack options. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 z-[1] rounded-lg bg-[#c8f25a]/35 mix-blend-multiply ring-2 ring-[#121212] transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)] motion-reduce:transition-none"
                  style={{ width: 'calc((100% - 12px) / 2)', transform: packs === 2 ? 'translateX(calc(100% + 12px))' : 'none' }}
                />
                {([1, 2] as const).filter((n) => n <= Math.max(product.inventory_count, 1)).map((n) => {
                  const total = product.price * n - (n === 2 ? COMBO_SAVING : 0)
                  const perGummy = gummiesPerPack ? total / (gummiesPerPack * n) : null
                  const active = packs === n
                  return (
                    <button
                      key={n}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setPacks(n)}
                      disabled={outOfStock}
                      className={`relative flex min-h-[96px] flex-col items-start rounded-lg border-[1.5px] p-3 text-left transition-colors ${active ? 'border-[#121212] bg-white' : 'border-[#121212]/40 bg-white hover:border-[#121212]'}`}
                    >
                      {n === 2 && (
                        <span className="absolute -top-2.5 right-2 rounded-full bg-[#121212] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[#c8f25a]">Save ₹{COMBO_SAVING / 100}</span>
                      )}
                      <span className="text-[14px] font-extrabold">{n === 1 ? '1 pack' : '2 packs'}</span>
                      <span className="text-[12px] text-[#555]">{n === 1 ? (servingsPerContainer ? `${servingsPerContainer} days` : 'Try it') : (servingsPerContainer ? `${servingsPerContainer * 2} days · best value` : 'Best value')}</span>
                      <span className="np-num mt-1 text-[20px] leading-none">
                        {formatRupees(total)}
                        {n === 2 && <span className="ml-1.5 text-[13px] font-normal text-[#666] line-through">{formatRupees(product.price * 2)}</span>}
                      </span>
                      {perGummy && <span className="mt-0.5 text-[12px] text-[#555]">₹{(perGummy / 100).toFixed(1)}/gummy</span>}
                    </button>
                  )
                })}
              </div>
              <button
                ref={addMagnet}
                type="button"
                onClick={() => addProgress.run(() => handleAddToCart())}
                disabled={outOfStock}
                aria-live="polite"
                className="relative mt-4 min-h-[54px] w-full overflow-hidden rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-6 text-[15px] font-extrabold uppercase tracking-[0.1em] text-[#121212] transition-colors hover:bg-[#b5e43f] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {/* Button to progress: fills, then shows a tick. */}
                {addProgress.state !== 'idle' && <span aria-hidden className="np-fill absolute inset-0 bg-[#121212]" />}
                <span className={`relative inline-flex items-center justify-center gap-2 ${addProgress.state !== 'idle' ? 'text-[#c8f25a]' : ''}`}>
                  {outOfStock
                    ? 'Out of stock'
                    : addProgress.state === 'done'
                      ? <><Check className="np-pop h-5 w-5" strokeWidth={3} aria-hidden /> Added</>
                      : addProgress.state === 'working'
                        ? 'Adding…'
                        : `Add to cart · ${formatRupees(product.price * packs - (packs === 2 ? COMBO_SAVING : 0))}`}
                </span>
              </button>
              {!outOfStock && product.inventory_count <= 10 && (
                <p className="mt-3 text-[14px] font-semibold text-[#C2410C]">Only {product.inventory_count} left in stock</p>
              )}

              <form
                className="mt-4"
                onSubmit={(e) => {
                  e.preventDefault()
                  setPinMsg(/^[1-9]\d{5}$/.test(pin)
                    ? `Delivering to ${pin}: usually 5–9 business days. Prepaid ships free; cash on delivery +₹20 (up to 3 packs). We confirm your pincode at checkout.`
                    : 'Enter a valid 6-digit pincode.')
                }}
              >
                <label htmlFor="pin" className="text-[13px] font-bold uppercase tracking-[0.06em]">Delivery details</label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="pin"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    value={pin}
                    onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setPinMsg(null) }}
                    placeholder="Enter pincode"
                    className="min-h-[48px] min-w-0 flex-1 rounded-full border-[1.5px] border-[#121212] bg-white px-4 text-[15px] outline-none focus:ring-2 focus:ring-[#c8f25a]"
                  />
                  <button type="submit" className="min-h-[48px] rounded-full border-[1.5px] border-[#121212] bg-[#121212] px-5 text-[13px] font-extrabold uppercase tracking-[0.1em] text-[#fff8e7]">Check</button>
                </div>
                {pinMsg && <p className="mt-2 text-[13px] text-[#3d3d3d]" aria-live="polite">{pinMsg}</p>}
              </form>
              <div className="mt-4 rounded-md border border-dashed border-[#121212] bg-[#fff1cf] px-4 py-3 text-[14px]">
                <p className="font-extrabold uppercase tracking-[0.06em]">Offers</p>
                <ul className="mt-1.5 space-y-1">
                  <li><strong>Combo:</strong> any 2 packs, ₹50 off. Adds up with a coupon.</li>
                  {coupons.map((c) => (
                    <li key={c.code}>
                      <strong>{c.code}:</strong> ₹{c.amountOff / 100} off orders above ₹{c.minSubtotal / 100}
                    </li>
                  ))}
                  <li className="text-[13px] text-[#555]">One coupon per order. Apply it at checkout.</li>
                </ul>
              </div>
            </div>
          )}

          <ul className="mt-6 grid grid-cols-1 gap-3 text-[14px] sm:grid-cols-3">
            <li className="flex items-start gap-2.5 rounded-md border border-[#121212]/20 bg-white/60 p-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#12BC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 shrink-0"><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.5" /><circle cx="17" cy="17.5" r="1.5" /></svg>
              <span><strong>Arrives in 5–9 business days.</strong> Free shipping prepaid, or cash on delivery (+₹20, up to 3 packs)</span>
            </li>
            <li className="flex items-start gap-2.5 rounded-md border border-[#121212]/20 bg-white/60 p-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#12BC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 shrink-0"><rect x="4" y="4" width="6" height="6" /><rect x="14" y="4" width="6" height="6" /><rect x="4" y="14" width="6" height="6" /><path d="M14 14h2v2h-2zM18 18h2v2h-2z" /></svg>
              <span><strong>Scan the QR</strong> to read your batch&apos;s lab report</span>
            </li>
            <li className="flex items-start gap-2.5 rounded-md border border-[#121212]/20 bg-white/60 p-3">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#12BC00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="mt-0.5 shrink-0"><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></svg>
              <span><strong>Damaged pack?</strong> We replace it. Film the unboxing and tell us within 48 hours. <Link href="/returns" className="underline">Policy</Link></span>
            </li>
          </ul>
          <a
            href={whatsappLink(`Hi NutriPanda, I have a question about ${product.name}.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-semibold text-[#15803d] underline-offset-4 hover:underline"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="shrink-0"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>
            Questions before you buy? WhatsApp us
          </a>
        </div>
      </div>

      {/* Sticky buy bar on phones */}
      {!isComingSoon && !outOfStock && (
        <div
          className={`fixed inset-x-0 bottom-0 z-40 border-t-[1.5px] border-[#121212] bg-[#fff8e7] px-4 py-3 transition-transform duration-300 lg:hidden ${showSticky ? 'translate-y-0' : 'translate-y-full'}`}
          aria-hidden={!showSticky}
          inert={!showSticky}
        >
          <p className="-mx-4 -mt-3 mb-2.5 bg-[#121212] py-1 text-center text-[11px] font-bold uppercase tracking-[0.08em] text-[#c8f25a]">Any 2 packs: ₹{COMBO_SAVING / 100} off · Free shipping prepaid</p>
          <div className="mx-auto flex max-w-[640px] items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-bold uppercase">{product.name}</p>
              <p className="np-num text-[20px] leading-tight">{formatRupees(product.price * packs - (packs === 2 ? COMBO_SAVING : 0))}<span className="ml-1.5 text-[12px] font-semibold">{packs === 2 ? '2 packs' : '1 pack'}</span></p>
            </div>
            <button
              type="button"
              tabIndex={showSticky ? 0 : -1}
              onClick={() => handleAddToCart()}
              className="min-h-[50px] rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-6 text-[14px] font-extrabold uppercase tracking-[0.1em]"
            >
              Add to cart
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
