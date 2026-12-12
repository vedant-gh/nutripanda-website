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
          className={`${size} ${i <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`}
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
    <section id="reviews" className="scroll-mt-20 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-heading text-3xl font-bold text-gray-900 sm:text-4xl">
              Customer Reviews
            </h2>
            {summary.count > 0 ? (
              <div className="mt-3 flex items-center gap-3">
                <Stars value={summary.average} size="h-5 w-5" />
                <span className="text-base font-semibold text-gray-900">
                  {summary.average.toFixed(1)} out of 5
                </span>
                <span className="text-sm text-gray-500">
                  ({summary.count} {summary.count === 1 ? 'review' : 'reviews'})
                </span>
              </div>
            ) : (
              <p className="mt-3 text-sm text-gray-500">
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
              className="min-h-[48px] rounded-full bg-gray-900 px-7 text-sm font-semibold text-white transition-colors hover:bg-black"
            >
              Write a review
            </button>
          )}
        </div>

        {done && (
          <p className="mt-6 rounded-xl bg-[#DCFDCC] px-4 py-3 text-sm font-medium text-gray-900" role="status">
            Thanks! Your review is now live.
          </p>
        )}

        {open && (
          <form
            onSubmit={handleSubmit}
            className="mt-8 rounded-2xl border border-gray-200 bg-[#fafafa] p-5 sm:p-6"
            noValidate
          >
            <fieldset>
              <legend className="text-sm font-semibold text-gray-900">Your rating</legend>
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
                    <svg
                      viewBox="0 0 24 24"
                      className={`h-8 w-8 ${i <= rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-300'}`}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden
                    >
                      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                    </svg>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-gray-900">Your name</span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                  maxLength={60}
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-base text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-gray-900">
                  City <span className="font-normal text-gray-500">(optional)</span>
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  maxLength={60}
                  autoComplete="address-level2"
                  className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-base text-gray-900 focus:border-gray-900 focus:outline-none"
                />
              </label>
            </div>

            <label className="mt-4 block">
              <span className="text-sm font-semibold text-gray-900">Your review</span>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                placeholder="Taste, how easy it is to take daily, anything you noticed…"
                className="mt-1.5 w-full rounded-lg border border-gray-300 bg-white px-3 py-3 text-base text-gray-900 focus:border-gray-900 focus:outline-none"
              />
              <span className="mt-1 block text-right text-xs text-gray-400">{body.length}/1000</span>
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
                className="min-h-[48px] rounded-full px-6 text-sm font-semibold text-gray-600 hover:text-gray-900"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[48px] rounded-full bg-[#12BC00] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#0fa600] disabled:opacity-60"
              >
                {submitting ? 'Posting…' : 'Post review'}
              </button>
            </div>
            <p className="mt-3 text-xs text-gray-500">
              Reviews are public and show your name and city. Please don&apos;t include phone
              numbers, links or medical advice.
            </p>
          </form>
        )}

        {reviews.length > 0 && (
          <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {visible.map((review) => (
              <li key={review.id} className="rounded-2xl border border-gray-200 bg-white p-5">
                <div className="flex items-center justify-between gap-3">
                  <Stars value={review.rating} />
                  <time className="text-xs text-gray-400" dateTime={review.created_at}>
                    {formatDate(review.created_at)}
                  </time>
                </div>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-gray-700">
                  {review.body}
                </p>
                <p className="mt-4 text-sm font-semibold text-gray-900">
                  {review.reviewer_name}
                  {review.reviewer_city && (
                    <span className="font-normal text-gray-500"> · {review.reviewer_city}</span>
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
              className="min-h-[48px] rounded-full border-2 border-gray-900 px-7 text-sm font-semibold text-gray-900 hover:bg-gray-900 hover:text-white"
            >
              Show all {reviews.length} reviews
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
