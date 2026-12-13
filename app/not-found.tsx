import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export const metadata = {
  title: 'Page not found | NutriPanda',
  robots: { index: false },
}

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <Navbar />
      <main className="px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto flex max-w-[1080px] flex-col items-center gap-10 lg:flex-row lg:gap-16">
          <div className="flex flex-1 flex-col items-start gap-5">
            <span className="rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#c8f25a]">
              Error 404
            </span>
            <h1 className="np-display text-[48px] sm:text-[72px]">
              This page went <em className="text-[#15803d]">snacking.</em>
            </h1>
            <p className="max-w-md text-[17px] leading-relaxed">
              We couldn&apos;t find what you were looking for. It may have moved, or the link might be off by a letter.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/products" className="inline-flex min-h-[52px] items-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-7 text-[14px] font-extrabold uppercase tracking-[0.08em]">
                Shop gummies
              </Link>
              <Link href="/" className="inline-flex min-h-[52px] items-center rounded-full border-[1.5px] border-[#121212] px-7 text-[14px] font-extrabold uppercase tracking-[0.08em] hover:bg-[#121212] hover:text-[#c8f25a]">
                Go home
              </Link>
            </div>
          </div>
          <Image
            src="/assets/home/panda-upside.webp"
            alt="NutriPanda mascot hanging upside down holding a gummy"
            width={700}
            height={534}
            className="h-auto w-full max-w-[360px]"
            priority
          />
        </div>
      </main>
      <Footer />
    </div>
  )
}
