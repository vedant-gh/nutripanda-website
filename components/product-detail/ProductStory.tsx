import Link from 'next/link'
import { QUALITY_FACTS, type ProductContent } from '@/lib/product-content'

function Tick({ className = 'text-brand-green' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`mt-0.5 h-5 w-5 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function Cross() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      className="mt-0.5 h-5 w-5 shrink-0 text-gray-400"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

/**
 * Editorial sections for a product page: why it exists, how to take it,
 * who it's for, the quality proof and buyer FAQs.
 */
export default function ProductStory({
  productName,
  content,
}: {
  productName: string
  content: ProductContent
}) {
  return (
    <>
      {/* Why + summary */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <p className="mb-6 rounded-2xl bg-accent-light-green p-5 text-base font-medium text-gray-900 sm:text-lg">
            {content.summary}
          </p>
          <h2 className="font-heading mb-6 text-3xl font-bold text-gray-900 sm:text-4xl">
            {content.why.heading}
          </h2>
          <div className="space-y-4 text-base leading-relaxed text-gray-700 sm:text-lg">
            {content.why.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* How to take + who it's for */}
      <section className="bg-gray-50 py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
          <div className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 className="font-heading mb-5 text-2xl font-bold text-gray-900 sm:text-3xl">
              How to take {productName}
            </h2>
            <ul className="space-y-3 text-gray-700">
              {content.howToTake.map((line) => (
                <li key={line} className="flex gap-3">
                  <Tick />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl bg-white p-6 sm:p-8">
            <h2 className="font-heading mb-5 text-2xl font-bold text-gray-900 sm:text-3xl">
              Who it&apos;s for
            </h2>
            <ul className="space-y-3 text-gray-700">
              {content.whoItsFor.map((line) => (
                <li key={line} className="flex gap-3">
                  <Tick />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <h3 className="mt-6 mb-3 text-base font-bold text-gray-900">
              Check with a doctor first
            </h3>
            <ul className="space-y-3 text-sm text-gray-600">
              {content.notFor.map((line) => (
                <li key={line} className="flex gap-3">
                  <Cross />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Quality proof */}
      <section id="how-we-test" className="scroll-mt-20 bg-black py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading mb-3 text-3xl font-bold sm:text-4xl">
            Every dose. Verified.
          </h2>
          <p className="mb-8 max-w-2xl text-white/70">
            Don&apos;t take our word for what&apos;s inside. Here is how you can check it yourself.
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {QUALITY_FACTS.points.map((point) => (
              <div key={point.title} className="rounded-2xl border border-white/15 p-5">
                <Tick className="text-white" />
                <h3 className="mt-3 mb-2 font-bold">{point.title}</h3>
                <p className="text-sm text-white/70">{point.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading mb-8 text-3xl font-bold text-gray-900 sm:text-4xl">
            {productName}: your questions
          </h2>
          <div className="divide-y divide-gray-200 border-y border-gray-200">
            {content.faqs.map((faq) => (
              <details key={faq.question} className="group py-2">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-2 text-base font-bold text-gray-900 sm:text-lg">
                  {faq.question}
                  <span
                    aria-hidden="true"
                    className="text-2xl leading-none text-brand-green transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-3 text-gray-700">{faq.answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-sm text-gray-600">
            New to gummy supplements? Read our{' '}
            <Link
              href="/guides/vegan-gummies-india"
              className="font-semibold text-brand-green underline underline-offset-2"
            >
              guide to vegan gummies in India
            </Link>{' '}
            or our{' '}
            <Link href="/returns" className="font-semibold text-brand-green underline underline-offset-2">
              returns policy
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  )
}
