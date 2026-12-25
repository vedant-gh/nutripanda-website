import Image from 'next/image'
import Link from 'next/link'
import { QUALITY_FACTS, type ProductContent } from '@/lib/product-content'

function Tick({ className = 'text-[#12BC00]' }: { className?: string }) {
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
      className="mt-0.5 h-5 w-5 shrink-0 text-[#888]"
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
      <section className="border-t-[1.5px] border-[#121212] px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <p className="mb-8 rounded-lg border-[1.5px] border-[#121212] bg-[#c8f25a] p-5 text-[17px] font-semibold leading-relaxed sm:text-[18px]">
            {content.summary}
          </p>
          <h2 className="np-display mb-6 text-[36px] sm:text-[52px]">
            {content.why.heading}
          </h2>
          <div className="space-y-4 text-[17px] leading-relaxed text-[#2b2b2b]">
            {content.why.paragraphs.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      {/* How to take + who it's for */}
      <section className="px-4 pb-16 sm:px-6 sm:pb-20">
        <div className="mx-auto grid max-w-[1280px] gap-6 md:grid-cols-2">
          <div className="rounded-lg border-[1.5px] border-[#121212] bg-white p-6 sm:p-8">
            <h2 className="np-display mb-5 text-[30px] sm:text-[38px]">
              How to take {productName}
            </h2>
            <ul className="space-y-3 text-[16px] text-[#2b2b2b]">
              {content.howToTake.map((line) => (
                <li key={line} className="flex gap-3">
                  <Tick />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border-[1.5px] border-[#121212] bg-white p-6 sm:p-8">
            <h2 className="np-display mb-5 text-[30px] sm:text-[38px]">
              Before you start
            </h2>
            <h3 className="mb-3 text-[15px] font-extrabold uppercase tracking-[0.04em]">
              Check with a doctor first
            </h3>
            <ul className="space-y-3 text-[14px] text-[#555]">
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
      <section className="bg-[#121212] px-4 py-16 text-[#fff8e7] sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1280px]">
          <h2 className="np-display mb-3 text-[40px] sm:text-[60px]">
            Every dose. <em className="text-[#c8f25a]">Verified.</em>
          </h2>
          <p className="mb-8 max-w-2xl text-[16px] text-[#e6e0d0]">
            Don&apos;t take our word for what&apos;s inside. Here is how you can check it yourself.
          </p>
          {content.labResults && (
            <div className="mb-10 overflow-hidden rounded-xl bg-white text-[#121212]">
              <div className="flex items-center justify-between gap-4 bg-[#c8f25a] px-5 py-4 sm:px-7">
                <Image src="/assets/logo-main.png" alt="NutriPanda" width={140} height={44} className="h-9 w-auto" />
                <p className="text-right text-[12px] font-extrabold uppercase tracking-[0.1em] sm:text-[13px]">
                  Third-party lab results
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-[14px] sm:text-[15px]">
                  <caption className="sr-only">Lab results per serving of 2 gummies</caption>
                  <thead>
                    <tr className="text-[12px] uppercase tracking-[0.08em] text-[#666]">
                      <th scope="col" className="py-3 pl-4 pr-2 font-bold sm:px-7">Ingredient</th>
                      <th scope="col" className="px-2 py-3 font-bold sm:px-3">Label</th>
                      <th scope="col" className="px-3 py-3 font-bold">Lab result</th>
                      <th scope="col" className="hidden px-3 py-3 font-bold sm:table-cell">Method</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-[#f6faf2]">
                      <td colSpan={4} className="px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-[#15803d] sm:px-7">
                        Lab verified
                      </td>
                    </tr>
                    {content.labResults.map((r) => (
                      <tr key={r.test} className="border-t border-[#121212]/10">
                        <th scope="row" className="py-4 pl-4 pr-2 font-extrabold sm:px-7">{r.test}</th>
                        <td className="whitespace-nowrap px-2 py-4 sm:px-3">{r.label}</td>
                        <td className="py-4 pl-2 pr-4 font-extrabold text-[#15803d] sm:px-3">
                          <span className="inline-flex items-start gap-1.5">
                            <Tick className="mt-0.5 shrink-0 text-[#15803d]" />
                            {r.result}
                          </span>
                        </td>
                        <td className="hidden px-3 py-4 text-[#555] sm:table-cell">{r.method}</td>
                      </tr>
                    ))}
                    {content.formulaDoses && (
                      <>
                        <tr className="bg-[#f6faf2]">
                          <td colSpan={4} className="px-5 py-2 text-[12px] font-extrabold uppercase tracking-[0.1em] text-[#6b756b] sm:px-7">
                            Also in every serving: formula dose
                          </td>
                        </tr>
                        {content.formulaDoses.map((f) => (
                          <tr key={f.name} className="border-t border-[#121212]/10">
                            <th scope="row" className="py-4 pl-4 pr-2 font-bold sm:px-7">{f.name}</th>
                            <td className="whitespace-nowrap px-2 py-4 sm:px-3">{f.dose}</td>
                            <td className="py-4 pl-2 pr-4 font-bold text-[#15803d] sm:px-3">
                              <span className="inline-flex items-start gap-1.5">
                                <Tick className="mt-0.5 shrink-0 text-[#15803d]" />
                                In every serving
                              </span>
                            </td>
                            <td className="hidden px-3 py-4 text-[#555] sm:table-cell">Formula</td>
                          </tr>
                        ))}
                      </>
                    )}
                  </tbody>
                </table>
              </div>
              <p className="border-t border-[#121212]/10 bg-[#f6faf2] px-5 py-3 text-[13px] text-[#555] sm:px-7">
                Label amounts are per serving of 2 gummies. Lab results are as reported in an independent lab&apos;s Certificate of Analysis.
              </p>
            </div>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {QUALITY_FACTS.points.map((point) => (
              <div key={point.title} className="rounded-md border-[1.5px] border-[#fff8e7] p-6">
                <Tick className="text-white" />
                <h3 className="mb-2 mt-3 text-[17px] font-extrabold uppercase">{point.title}</h3>
                <p className="text-[15px] leading-relaxed text-[#e6e0d0]">{point.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section id="faqs" className="px-4 py-16 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[860px]">
          <h2 className="np-display mb-8 text-[38px] sm:text-[56px]">
            Got <em>questions?</em>
          </h2>
          <div className="divide-y-[1.5px] divide-[#121212] border-y-[1.5px] border-[#121212]">
            {content.faqs.map((faq) => (
              <details key={faq.question} className="group py-2">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[17px] font-bold">
                  {faq.question}
                  <span
                    aria-hidden="true"
                    className="text-[26px] leading-none transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="pb-4 text-[16px] leading-relaxed text-[#3d3d3d]">{faq.answer}</p>
              </details>
            ))}
          </div>
          <p className="mt-6 text-[14px] text-[#555]">
            New to gummy supplements? Read our{' '}
            <Link
              href="/guides/vegan-gummies-india"
              className="font-bold text-[#121212] underline underline-offset-2"
            >
              guide to vegan gummies in India
            </Link>{' '}
            or our{' '}
            <Link href="/returns" className="font-bold text-[#121212] underline underline-offset-2">
              returns policy
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  )
}

/**
 * "Sound familiar?" + "Made for" block, shown right under the product hero
 * so the page opens on the buyer's problem, not the ingredient list.
 */
export function ProductPainPoints({ content }: { content: ProductContent }) {
  const { painPoints, personas } = content
  return (
    <section className="border-t-[1.5px] border-[#121212] bg-[#c8f25a] px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1280px]">
        <h2 className="np-display mb-3 text-[40px] sm:text-[60px]">
          {painPoints.heading.replace('?', '')}<em>?</em>
        </h2>
        <p className="mb-10 max-w-2xl text-[17px] leading-relaxed text-[#2b2b2b]">{painPoints.intro}</p>
        <div className="grid gap-4 md:grid-cols-2">
          {painPoints.items.map((item) => (
            <div key={item.pain} className="flex flex-col gap-3 rounded-xl bg-[#fff8e7] p-6 sm:p-8">
              <p className="np-display text-[22px] leading-tight sm:text-[26px]">{item.pain}</p>
              <p className="text-[15px] leading-relaxed text-[#3d3d3d]">
                <span className="font-bold text-[#15803d]">How it helps: </span>
                {item.help}
              </p>
            </div>
          ))}
        </div>

        <h2 className="np-display mb-6 mt-16 text-[36px] sm:text-[52px]">
          Made <em>for</em>
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {personas.map((p) => (
            <div key={p.title} className="flex gap-3 rounded-xl bg-white p-5">
              <Tick className="text-[#15803d]" />
              <div>
                <p className="text-[16px] font-extrabold">{p.title}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-[#555]">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[13px] text-[#3d3d3d]">
          Adults: 2 gummies a day. Children above 12: 1 gummy a day. Not for children under 12. A nutritional supplement, not a medicine. Use alongside a balanced diet, water and sleep.
        </p>
      </div>
    </section>
  )
}
