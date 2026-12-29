'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { ProductReview, ReviewSummary } from '@/types/supabase'

function Stars({ value, size = 'h-4 w-4' }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`${size} ${i <= Math.round(value) ? 'fill-[#121212] text-[#121212]' : 'fill-transparent text-[#121212]/40'}`}
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden
        >
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
        </svg>
      ))}
    </span>
  )
}

export { Stars }

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const INITIAL_VISIBLE = 6

export default function ProductReviews({
  productId,
  productName,
  reviews,
  summary,
}: {
  productId: string
  productName: string
  reviews: ProductReview[]
  summary: ReviewSummary
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [showAll, setShowAll] = useState(false)
  const [rating, setRating] = useState(0)
  const [name, setName] = useState('')
  const [city, setCity] = useState('')
  const [body, setBody] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const visible = showAll ? reviews : reviews.slice(0, INITIAL_VISIBLE)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (rating < 1) {
      setError('Please choose a star rating')
      return
    }
    setSubmitting(true)
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, name, city, rating, body, website }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string }
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong. Please try again.')
        return
      }
      setDone(true)
      setOpen(false)
      setRating(0)
      setName('')
      setCity('')
      setBody('')
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section id="reviews" className="scroll-mt-20 border-t-[1.5px] border-[#121212] px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1280px]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="np-display text-[38px] sm:text-[56px]">
              Customer <em>reviews</em>
            </h2>
            {summary.count > 0 ? (
              <div className="mt-3 flex items-center gap-3">
                <Stars value={summary.average} size="h-5 w-5" />
                <span className="text-base font-semibold text-[#121212]">
                  {summary.average.toFixed(1)} out of 5
                </span>
                <span className="text-sm text-[#555]">
                  ({summary.count} {summary.count === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#555]">
                No reviews yet. Tried {productName}? Be the first to tell others how it went.
              </p>
            )}
          </div>
          {!open && (
            <button
              type="button"
              onClick={() => {
                setOpen(true)
                setDone(false)
              }}
              className="min-h-[48px] rounded-full bg-[#121212] px-7 text-sm font-extrabold uppercase tracking-[0.06em] text-[#c8f25a] transition-colors hover:bg-[#121212]"
            >
              Write a review
            </button>
          )}
        </div>

        {done && (
          <p className="mt-6 rounded-lg border-[1.5px] border-[#121212] bg-[#c8f25a] px-4 py-3 text-sm font-medium text-[#121212]" role="status">
            Thanks! Your review is now live.
          </p>
        )}

        {open && (
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-lg border-[1.5px] border-[#121212] bg-[#fff1cf] p-5 sm:p-6"
            noValidate
          >
            <fieldset>
              <legend className="text-sm font-semibold text-[#121212]">Your rating</legend>
              <div className="mt-2 flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setRating(i)}
                    aria-label={`${i} star${i > 1 ? 's' : ''}`}
                    aria-pressed={rating === i}
                    className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white"
                  >
                    <LiquidStar filled={i <= rating} delayMs={(i - 1) * 60} />
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-[#121212]">Your name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-lg border border-[#121212]/40 bg-white px-3 py-3 text-base text-[#121212] focus:border-[#121212] focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-[#121212]">
                  City <span className="font-normal text-[#555]">(optional)</span>
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  maxLength={60}
                  autoComplete="address-level2"
                  className="mt-1.5 w-full rounded-lg border border-[#121212]/40 bg-white px-3 py-3 text-base text-[#121212] focus:border-[#121212] focus:outline-none"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="text-sm font-semibold text-[#121212]">Your review</span>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                placeholder="Taste, how easy it is to take daily, anything you noticed…"
                className="mt-1.5 w-full rounded-lg border border-[#121212]/40 bg-white px-3 py-3 text-base text-[#121212] focus:border-[#121212] focus:outline-none"
              />
              <span className="mt-1 block text-right text-xs text-[#666]">{body.length}/1000</span>
            </label>

            {/* Honeypot: hidden from people, filled by bots */}
            <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
              <label>
                Website
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </label>
            </div>

            {error && (
              <p className="mt-3 text-sm font-medium text-red-600" role="alert">
                {error}
              </p>
            )}

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="min-h-[48px] rounded-full px-6 text-sm font-semibold text-[#3d3d3d] hover:text-[#121212]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-8 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-colors hover:bg-[#b5e43f] disabled:opacity-60"
              >
                {submitting ? 'Posting…' : 'Post review'}
              </button>
            </div>
            <p className="mt-3 text-xs text-[#555]">
              Reviews are public and show your name and city. Please don&apos;t include phone
              numbers, links or medical advice.
            </p>
          </form>
        )}

        {reviews.length > 0 && (
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((review) => (
              <li key={review.id} className="rounded-lg border-[1.5px] border-[#121212] bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <Stars value={review.rating} />
                  <time className="text-xs text-[#666]" dateTime={review.created_at}>
                    {formatDate(review.created_at)}
                  </time>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#2b2b2b]">
                  {review.body}
                </p>
                <p className="mt-4 text-sm font-semibold text-[#121212]">
                  {review.reviewer_name}
                  {review.reviewer_city && (
                    <span className="font-normal text-[#555]"> · {review.reviewer_city}</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        )}

        {reviews.length > INITIAL_VISIBLE && !showAll && (
          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="min-h-[48px] rounded-full border-[1.5px] border-[#121212] px-7 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] hover:bg-[#121212] hover:text-[#c8f25a]"
            >
              Show all {reviews.length} reviews
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

const STAR_PATH = 'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z'

/** Liquid fill: a picked star fills up with a moving wave, like the reel's "liquid heart". */
function LiquidStar({ filled, delayMs }: { filled: boolean; delayMs: number }) {
  const id = `np-star-${delayMs}`
  return (
    <svg viewBox="0 0 24 24" className="h-8 w-8 overflow-visible" aria-hidden>
      <defs>
        <clipPath id={id}>
          <path d={STAR_PATH} />
        </clipPath>
      </defs>
      {filled && (
        <g clipPath={`url(#${id})`}>
          <g className="np-liquid-rise" style={{ animationDelay: `${delayMs}ms` }}>
            <path
              className="np-liquid-wave"
              d="M0 3 Q 6 0 12 3 T 24 3 T 36 3 T 48 3 V 26 H 0 Z"
              fill="#121212"
            />
          </g>
        </g>
      )}
      <path d={STAR_PATH} fill="none" stroke="#121212" strokeOpacity={filled ? 1 : 0.4} strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}
