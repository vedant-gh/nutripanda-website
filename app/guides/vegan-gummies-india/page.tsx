import type { ReactNode } from 'react'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { SITE_NAME, SITE_URL, absoluteUrl, buildPageMetadata } from '@/lib/seo'

const PATH = '/guides/vegan-gummies-india'
const TITLE = 'Vegan Gummies in India: How to Choose a Supplement That Is Actually Vegan'
const DESCRIPTION =
  'A plain-English guide to vegan gummy supplements in India: pectin vs gelatin, hidden animal ingredients, the green dot vs the vegan logo, sugar, real doses and how to check lab reports.'
const PUBLISHED = '2026-12-12'
const UPDATED = '2026-12-12'

export const metadata = buildPageMetadata({
  title: 'Vegan Gummies in India: Buyer’s Guide | NutriPanda',
  description: DESCRIPTION,
  path: PATH,
})

// Pages with no dynamic data can be fully static.
export const dynamic = 'force-static'

const TOC = [
  { id: 'what-makes-vegan', label: 'What makes a gummy vegan' },
  { id: 'pectin-vs-gelatin', label: 'Pectin vs gelatin' },
  { id: 'hidden-ingredients', label: 'Hidden animal ingredients' },
  { id: 'green-dot', label: 'Green dot vs vegan logo' },
  { id: 'sugar', label: 'Sugar and sweeteners' },
  { id: 'dose', label: 'Is the dose real?' },
  { id: 'proof', label: 'Licences and lab reports' },
  { id: 'gummies-vs-tablets', label: 'Gummies vs tablets' },
  { id: 'checklist', label: '60-second checklist' },
  { id: 'faq', label: 'FAQs' },
]

const HIDDEN_INGREDIENTS = [
  {
    name: 'Gelatin',
    where: 'The gelling agent in most gummies',
    source: 'Animal skin, bones and connective tissue',
  },
  {
    name: 'Beeswax',
    where: 'Glazing or anti-stick coating',
    source: 'Bees',
  },
  {
    name: 'Shellac (INS 904)',
    where: 'Shiny glaze on gummies and tablets',
    source: 'Secretion of the lac insect',
  },
  {
    name: 'Carmine (INS 120)',
    where: 'Red and pink colour',
    source: 'Crushed cochineal insects',
  },
  {
    name: 'Vitamin D3 (cholecalciferol)',
    where: 'Vitamin blends',
    source: 'Usually lanolin from sheep wool, unless the label says lichen-derived',
  },
  {
    name: 'Collagen',
    where: 'Beauty and skin gummies',
    source: 'Fish or bovine (cow) tissue',
  },
]

const CHECKLIST = [
  'The gelling agent is pectin, agar or starch, not gelatin.',
  'No beeswax, shellac or carmine in the ingredient list.',
  'The pack carries a vegan claim or the FSSAI vegan logo, not just the green dot.',
  'Sugar per serving is shown, and you are comfortable with it.',
  'Every active ingredient has an amount in mg or mcg per serving.',
  'A 14-digit FSSAI licence number is printed on the pack.',
  'The brand shows a lab report (CoA) for the batch you are holding.',
]

const FAQS = [
  {
    q: 'Are gummy vitamins vegan?',
    a: 'Not by default. Most gummies are set with gelatin, which comes from animals. A gummy is vegan only if it uses a plant gelling agent such as pectin or agar and avoids other animal-derived ingredients like beeswax, shellac, carmine and lanolin-based vitamin D3.',
  },
  {
    q: 'Does the green dot mean a supplement is vegan?',
    a: 'No. The green dot means vegetarian. Vegetarian products can still contain milk, honey or beeswax. Look for an explicit vegan claim or the FSSAI vegan logo.',
  },
  {
    q: 'What is pectin?',
    a: 'Pectin is a soluble fibre found in fruit, commonly extracted from citrus peel and apples. It is what sets jam. In gummies it replaces gelatin to give a vegan chew.',
  },
  {
    q: 'Are sugar-free gummies healthier?',
    a: 'They avoid the added sugar that comes with a daily gummy habit, which matters if you take one or two products every day for months. Check which sweetener is used instead. Monk fruit and stevia are plant-derived; some sugar alcohols can upset the stomach in larger amounts.',
  },
  {
    q: 'How do I check if a supplement brand is licensed in India?',
    a: 'Find the 14-digit FSSAI licence number on the pack and look it up on the FSSAI FoSCoS portal. If there is no number on the pack, do not buy it.',
  },
  {
    q: 'Do gummies melt in Indian summers?',
    a: 'Gummies can soften in high heat. Keep the jar closed, away from direct sunlight and out of hot cars. Pectin gummies hold up better in heat than gelatin gummies, which melt at a lower temperature.',
  },
]

function ArticleJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    '@id': `${SITE_URL}${PATH}#article`,
    headline: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl(PATH),
    mainEntityOfPage: absoluteUrl(PATH),
    datePublished: PUBLISHED,
    dateModified: UPDATED,
    inLanguage: 'en-IN',
    author: { '@id': `${SITE_URL}/#organization` },
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
  const breadcrumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
      { '@type': 'ListItem', position: 2, name: 'Vegan gummies in India', item: absoluteUrl(PATH) },
    ],
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs).replace(/</g, '\\u003c') }}
      />
    </>
  )
}

function Tick() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="#12BC00"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-1 h-5 w-5 shrink-0"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  )
}

function H2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2
      id={id}
      className="font-heading mt-14 mb-5 scroll-mt-24 text-2xl font-bold tracking-tight text-[#121212] sm:text-3xl"
    >
      {children}
    </h2>
  )
}

export default function VeganGummiesGuidePage() {
  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <ArticleJsonLd />
      <Navbar />

      <main>
        <article className="mx-auto max-w-3xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#666] sm:text-sm">
            <Link href="/" className="transition-colors hover:text-[#3d3d3d]">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-[#2b2b2b]">Vegan gummies in India</span>
          </nav>

          <header>
            <div className="mb-4 inline-flex items-center rounded-full bg-[#c8f25a] px-3 py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2b2b2b]">
                Buyer&apos;s guide
              </span>
            </div>
            <h1 className="np-display text-[36px] sm:text-[52px] lg:text-[64px]">
              Vegan gummies in India: how to choose one that is actually vegan
            </h1>
            <p className="mt-4 text-sm text-[#555]">
              By the {SITE_NAME} team · Updated{' '}
              <time dateTime={UPDATED}>12 December 2026</time>
            </p>
          </header>

          {/* Answer first */}
          <div className="mt-8 rounded-lg bg-[#fff8e7] border-b-[1.5px] border-[#121212] p-6 text-base leading-relaxed text-[#2b2b2b] sm:text-lg">
            <p>
              <strong>Short answer:</strong> a gummy supplement is vegan only if it is set
              with a plant gelling agent such as pectin or agar instead of gelatin, and
              contains no other animal-derived ingredients such as beeswax, shellac, carmine
              or lanolin-based vitamin D3. In India, the green dot on a pack means
              vegetarian, not vegan, so read the ingredient list or look for an explicit
              vegan claim.
            </p>
          </div>

          {/* Table of contents */}
          <nav aria-label="On this page" className="mt-10 rounded-lg border border-[#121212]/10 p-6">
            <p className="mb-3 text-sm font-bold uppercase tracking-wider text-[#555]">
              On this page
            </p>
            <ol className="grid gap-1 text-[#2b2b2b] sm:grid-cols-2">
              {TOC.map((item, i) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="inline-flex min-h-11 items-center hover:text-[#15803d]"
                  >
                    {i + 1}. {item.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="text-base leading-relaxed text-[#2b2b2b] sm:text-lg [&_p]:mt-4">
            <H2 id="what-makes-vegan">What makes a gummy vegan</H2>
            <p>
              A gummy is a set gel. Something has to turn a warm, sweet liquid into a chew
              that holds its shape, and that something decides whether the gummy is vegan.
              Most gummies on the market use gelatin because it is cheap and gives a
              familiar bouncy texture. Gelatin is made from animal collagen, so any gummy
              that contains it is not vegan and not vegetarian.
            </p>
            <p>
              Vegan gummies replace gelatin with a plant-based gelling agent. The common
              ones are <strong>pectin</strong> (from fruit), <strong>agar</strong> (from
              seaweed) and modified <strong>starches</strong>. Swapping the gel is only the
              first step: the colours, coatings and active ingredients also have to be free
              of animal sources.
            </p>

            <H2 id="pectin-vs-gelatin">Pectin vs gelatin</H2>
            <p>
              Pectin is a soluble fibre found naturally in fruit, mostly extracted from
              citrus peel and apples. It is the same thing that sets homemade jam. Gelatin
              is boiled out of animal skin, bones and connective tissue.
            </p>
            <div tabIndex={0} role="region" aria-label="Comparison table" className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[480px] border-collapse text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b-2 border-gray-900">
                    <th className="py-3 pr-4 font-bold text-[#121212]"><span className="sr-only">Attribute</span></th>
                    <th className="py-3 pr-4 font-bold text-[#121212]">Pectin</th>
                    <th className="py-3 font-bold text-[#121212]">Gelatin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#121212]/15">
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#121212]">Source</td>
                    <td className="py-3 pr-4">Fruit (citrus peel, apple)</td>
                    <td className="py-3">Animal skin, bones, tissue</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#121212]">Vegan / vegetarian</td>
                    <td className="py-3 pr-4">Yes / yes</td>
                    <td className="py-3">No / no</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#121212]">Texture</td>
                    <td className="py-3 pr-4">Softer, shorter bite, like a fruit jelly</td>
                    <td className="py-3">Bouncy and elastic</td>
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-semibold text-[#121212]">Heat</td>
                    <td className="py-3 pr-4">Holds its shape at higher temperatures</td>
                    <td className="py-3">Softens and melts at lower temperatures</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              For Indian summers, that last row matters. A pectin gummy is less likely to
              turn into a single sticky block in a hot delivery van or a bag on the way to
              work.
            </p>

            <H2 id="hidden-ingredients">Hidden animal ingredients to watch for</H2>
            <p>
              A pack can say &ldquo;gelatin-free&rdquo; and still not be vegan. These are
              the ingredients that most often slip through:
            </p>
            <div tabIndex={0} role="region" aria-label="Comparison table" className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[520px] border-collapse text-left text-sm sm:text-base">
                <thead>
                  <tr className="border-b-2 border-gray-900">
                    <th className="py-3 pr-4 font-bold text-[#121212]">Ingredient</th>
                    <th className="py-3 pr-4 font-bold text-[#121212]">Where it hides</th>
                    <th className="py-3 font-bold text-[#121212]">Comes from</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#121212]/15">
                  {HIDDEN_INGREDIENTS.map((row) => (
                    <tr key={row.name}>
                      <td className="py-3 pr-4 font-semibold text-[#121212]">{row.name}</td>
                      <td className="py-3 pr-4">{row.where}</td>
                      <td className="py-3">{row.source}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <H2 id="green-dot">The green dot is not a vegan logo</H2>
            <p>
              Every packaged food in India carries a green dot (vegetarian) or a brown dot
              (non-vegetarian). The green dot tells you there is no meat, fish or egg. It
              does not rule out milk, honey or beeswax, all of which are vegetarian but not
              vegan.
            </p>
            <p>
              FSSAI has a separate vegan logo for products that meet its vegan food
              rules. If a supplement claims to be vegan, the ingredient list should back it
              up line by line. When in doubt, the ingredient list beats the front of the
              pack.
            </p>

            <H2 id="sugar">Sugar and sweeteners</H2>
            <p>
              A gummy has to taste good, and the easiest way to do that is sugar or glucose
              syrup. One gummy will not matter much. Two or three products a day, every
              day, for a year, adds up. Check the nutrition table for sugar per serving and
              see where sugar or glucose syrup sits in the ingredient list: ingredients are
              listed by weight, so the first one is the biggest.
            </p>
            <p>
              Sugar-free gummies use other sweeteners. Monk fruit and stevia are
              plant-derived and used in small amounts. Some sugar alcohols, such as
              maltitol, can cause bloating if you eat a lot of them.
            </p>

            <H2 id="dose">Is the dose real?</H2>
            <p>
              This is where many supplements, vegan or not, fall down. The industry has a
              name for it: <strong>angel dusting</strong>. A brand adds a tiny amount of a
              well-known ingredient, far below any useful level, so it can be named on the
              front of the pack.
            </p>
            <p>How to spot it:</p>
            <ul className="mt-4 space-y-3">
              <li className="flex gap-3">
                <Tick />
                <span>
                  Every active ingredient should have an amount per serving in mg or mcg.
                  &ldquo;Proprietary blend&rdquo; with one total weight hides the individual
                  doses.
                </span>
              </li>
              <li className="flex gap-3">
                <Tick />
                <span>
                  Check the serving size. If a serving is two gummies, the amounts on the
                  label are for two, and a 30-gummy pack lasts 15 days, not 30.
                </span>
              </li>
              <li className="flex gap-3">
                <Tick />
                <span>
                  For vitamins and minerals, compare the amount with the Recommended Dietary
                  Allowances published by ICMR-NIN. For minerals, look for the
                  <em> elemental</em> amount (for example, &ldquo;10 mg elemental zinc&rdquo;),
                  not just the weight of the compound.
                </span>
              </li>
            </ul>

            <H2 id="proof">Licences and lab reports: how to check the brand</H2>
            <p>
              Health supplements in India are regulated by FSSAI as nutraceuticals. Every
              legitimate pack prints a 14-digit FSSAI licence number. You can look it up on
              FSSAI&apos;s FoSCoS portal to see whether it is valid and who it belongs to.
            </p>
            <p>
              A licence tells you the business is registered. It does not tell you what is
              inside a specific batch. For that you need a <strong>Certificate of
              Analysis (CoA)</strong>: a lab report showing what was measured in that
              batch. The strongest version comes from an independent lab accredited by
              NABL (National Accreditation Board for Testing and Calibration
              Laboratories), not from the manufacturer itself. Ask the brand for it. If
              they cannot or will not share one, that is an answer too.
            </p>

            <H2 id="gummies-vs-tablets">Gummies vs tablets: an honest comparison</H2>
            <p>
              <strong>Where gummies win:</strong> they are easy to take, they do not need
              water, and people tend to keep taking something they enjoy. A supplement only
              works if you take it consistently.
            </p>
            <p>
              <strong>Where tablets win:</strong> a tablet can pack in more. Large doses of
              some minerals, such as calcium or magnesium, are hard to fit into a gummy
              without making the serving many gummies long. Tablets also need no sweetener.
            </p>
            <p>
              The practical answer: gummies are a good fit for ingredients that work at
              modest doses, taken daily. If your doctor has prescribed a high-dose
              supplement for a deficiency, take what they prescribed.
            </p>

            <H2 id="checklist">The 60-second checklist</H2>
            <ul className="mt-4 space-y-3 rounded-lg border border-[#121212]/10 p-6">
              {CHECKLIST.map((item) => (
                <li key={item} className="flex gap-3">
                  <Tick />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <H2 id="nutripanda">Where NutriPanda fits</H2>
            <p>
              We built NutriPanda against this checklist. Our gummies are set with pectin,
              sweetened with monk fruit with no added sugar, and list every active
              ingredient with its amount. Every batch is tested by an independent
              NABL-accredited lab, and the QR code on each pack opens that batch&apos;s
              Certificate of Analysis. Our FSSAI licence number is 17722026000232.
            </p>
            <p>
              See the full labels for{' '}
              <Link
                href="/products/immunity-support"
                className="font-semibold text-[#15803d] underline underline-offset-2"
              >
                Immunity Support
              </Link>{' '}
              and{' '}
              <Link
                href="/products/skin-support"
                className="font-semibold text-[#15803d] underline underline-offset-2"
              >
                Skin Support
              </Link>
              , or read{' '}
              <Link href="/about" className="font-semibold text-[#15803d] underline underline-offset-2">
                why we started NutriPanda
              </Link>
              .
            </p>

            <H2 id="faq">Frequently asked questions</H2>
            <div className="divide-y divide-[#121212]/15 border-y border-[#121212]/15">
              {FAQS.map((faq) => (
                <div key={faq.q} className="py-5">
                  <h3 className="text-lg font-bold text-[#121212]">{faq.q}</h3>
                  <p className="!mt-2">{faq.a}</p>
                </div>
              ))}
            </div>

            <p className="!mt-10 text-sm text-[#555]">
              This guide is general information, not medical advice. If you are pregnant,
              nursing, taking medication or managing a health condition, check with your
              doctor before starting any supplement.
            </p>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  )
}
