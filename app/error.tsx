'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { MailIcon } from '@/components/ContactIcons'

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-screen items-center bg-[#fff8e7] px-4 py-16 text-[#121212] sm:px-6">
      <main className="mx-auto flex max-w-xl flex-col items-start gap-5">
        <span className="rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#c8f25a]">
          Something went wrong
        </span>
        <h1 className="np-display text-[44px] sm:text-[64px]">
          A gummy got <em className="text-[#15803d]">stuck.</em>
        </h1>
        <p className="text-[17px] leading-relaxed">
          This page didn&apos;t load properly. Please try again. If it keeps happening, email us at{' '}
          <a href="mailto:contact@nutripanda.in" className="inline-flex items-center gap-1.5 align-bottom font-bold underline underline-offset-2"><MailIcon />contact@nutripanda.in</a>.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="min-h-[52px] rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-7 text-[14px] font-extrabold uppercase tracking-[0.08em]"
          >
            Try again
          </button>
          <Link href="/" className="inline-flex min-h-[52px] items-center rounded-full border-[1.5px] border-[#121212] px-7 text-[14px] font-extrabold uppercase tracking-[0.08em]">
            Go home
          </Link>
        </div>
      </main>
    </div>
  )
}
