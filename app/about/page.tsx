import Image from 'next/image'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { SITE_URL, absoluteUrl, buildPageMetadata } from '@/lib/seo'
import { getFeaturedProducts } from '@/lib/supabase/queries'
import { BuyCards } from '@/components/home/HomeProducts'
import ShopBar from '@/components/home/ShopBar'
import { QUALITY_FACTS } from '@/lib/product-content'

export const metadata = buildPageMetadata({
  title: 'Our Story: Why NutriPanda Exists | NutriPanda',
  description:
    'Microbiologist Vedant Rinwa started NutriPanda in 2025 to end "angel dusting": real label doses, NABL lab-tested batches and a QR lab report on every pack.',
  path: '/about',
})

/**
 * Founder details. Only `name` and `role` are confirmed and public today.
 * Fill in `photo` (path under /public) and `bio` when ready; the page shows
 * them only when they are set, so nothing half-written ever goes live.
 */
const FOUNDER: {
  name: string
  role: string
  photo: string | null
  bio: string[]
} = {
  name: 'Vedant Rinwa',
  role: 'Founder',
  photo: '/assets/about/vedant.webp',
  bio: [
    'A microbiologist by training. Before starting NutriPanda in 2025, Vedant interned at DRDO and IIT Jodhpur and completed an industrial internship.',
  ],
}

function AboutJsonLd() {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    '@id': `${SITE_URL}/about#webpage`,
    url: absoluteUrl('/about'),
    name: 'Our Story: Why NutriPanda Exists',
    about: { '@id': `${SITE_URL}/#organization` },
    mainEntity: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      foundingDate: '2025',
      foundingLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: 'Jaipur',
          addressRegion: 'Rajasthan',
          addressCountry: 'IN',
        },
      },
      founder: {
        '@type': 'Person',
        '@id': `${SITE_URL}/about#founder`,
        name: FOUNDER.name,
        jobTitle: FOUNDER.role,
        knowsAbout: ['Microbiology', 'Nutritional supplements'],
        worksFor: { '@id': `${SITE_URL}/#organization` },
        ...(FOUNDER.photo ? { image: absoluteUrl(FOUNDER.photo) } : {}),
      },
    },
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}

const VALUES = [
  {
    number: '01',
    title: 'Clean Ingredients',
    description:
      'No gelatin and no added sugar. Every active ingredient is listed with its amount per serving.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
        <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
      </svg>
    ),
  },
  {
    number: '02',
    title: '100% Vegan',
    description:
      'Every gummy uses pectin, a plant-based alternative to gelatin. Suitable for vegetarians, vegans, and your conscience.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M17 8c.7-1 1-2.2 1-3.5C18 2 16 0 16 0s-2 2-2 4.5c0 1.3.3 2.5 1 3.5" />
        <path d="M12 19c-4.4 0-8-1.8-8-4V9c0 2.2 3.6 4 8 4s8-1.8 8-4v6c0 2.2-3.6 4-8 4z" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Made in India',
    description:
      'Manufactured in FSSAI-certified facilities with strict quality controls. Proudly Indian, globally inspired.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Science-Backed',
    description:
      'Every formulation is based on clinical research and recommended daily values. No fairy dust. Just science.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6">
        <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
        <path d="M6.453 15h11.094" />
        <path d="M8.5 2h7" />
      </svg>
    ),
  },
]

const STATS = [
  { value: '0g', label: 'Added sugar' },
  { value: '100%', label: 'Vegan formulas' },
  { value: 'FSSAI', label: 'Certified facility' },
  { value: 'Every', label: 'Batch lab tested' },
]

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

// Prices and stock on the buy cards refresh like the homepage.
export const revalidate = 3600

export default async function AboutPage() {
  const live = (await getFeaturedProducts()).filter((p) => !p.is_coming_soon)

  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <AboutJsonLd />
      <Navbar />
      <main>
        {/* Hero — panda drops in from the top-left, copy sits at the bottom */}
        <section className="relative overflow-hidden bg-[#fff8e7] border-b-[1.5px] border-[#121212]">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-2 px-6 pb-16 sm:px-8 sm:pb-20 lg:grid-cols-2 lg:items-end lg:gap-8 lg:px-12 lg:pb-24">
            {/* Left: panda — cut out, sticks flush to the top */}
            <div className="flex justify-center lg:justify-start lg:self-start">
              <Image
                src="/assets/about-panda-cutout.png"
                alt="NutriPanda mascot hanging upside down"
                width={933}
                height={712}
                priority
                className="h-auto w-full max-w-[300px] object-contain sm:max-w-[420px] lg:max-w-[600px]"
              />
            </div>

            {/* Right: copy — padded from the top, sits toward the bottom */}
            <div className="flex flex-col items-center justify-end pt-12 text-center sm:pt-16 lg:items-start lg:pb-10 lg:pt-32 lg:text-left">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[#c8f25a] px-4 py-1.5">
                <span className="text-xs font-semibold tracking-wide text-[#2b2b2b]">
                  Our story
                </span>
              </div>

              <h1 className="np-display text-[44px] sm:text-[60px] lg:text-[72px]">
                We make vitamins
                <br />
                you&apos;ll <span className="text-[#15803d]">actually take.</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#555] sm:text-lg lg:max-w-md">
                NutriPanda started with a simple frustration. Why does something so
                essential have to taste so bad? So we built the gummies we wished existed.
              </p>

              <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:gap-4 lg:items-start">
                <Link
                  href="/products"
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-8 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-all hover:bg-[#b5e43f] active:scale-[0.98] sm:px-10 sm:text-base"
                >
                  Shop Now
                </Link>
                <a
                  href="#story"
                  className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#121212] px-8 py-3 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-all hover:bg-[#121212] hover:text-[#c8f25a] active:scale-[0.98] sm:px-10 sm:text-base"
                >
                  Read Story
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Stats strip */}
        <section className="border-y border-[#121212]/10 bg-white">
          <div className="mx-auto grid max-w-[1280px] grid-cols-2 divide-x divide-gray-100 px-4 sm:grid-cols-4 sm:px-6 lg:px-8">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-4 py-8 text-center sm:py-10">
                <p className="font-heading text-2xl font-bold tracking-tight text-[#121212] sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium uppercase tracking-wider text-[#555] sm:text-sm">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Founder Story */}
        <section id="story" className="py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-[#c8f25a] px-3 py-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#2b2b2b]">
                How it started
              </span>
            </div>
            <h2 className="font-heading text-3xl font-bold tracking-tight text-[#121212] sm:text-4xl">
              Why NutriPanda exists
            </h2>

            <div className="mt-8 space-y-5 text-base leading-relaxed text-[#3d3d3d] sm:text-lg">
              <p>
                NutriPanda started in 2025 with a jar of multivitamin gummies.
                {' '}{FOUNDER.name}&apos;s little sister was eating them, and Vedant, a
                microbiologist, turned the jar around to read the label. The ingredient list
                did not match the nutrition chart.
              </p>
              <p>
                Other brands were no better. Label after label listed a long line of
                ingredients, each one at an amount too small to do anything. The industry
                calls it &ldquo;angel dusting&rdquo;: a pinch of a famous ingredient so the
                name can go on the front of the pack. You pay for the label, not the dose.
              </p>
              <p>
                So NutriPanda was built to do the opposite: put real, meaningful
                amounts on the label, then prove they are in the pack. And put them in a
                gummy, because the best supplement is the one you actually keep taking.
              </p>
              <p>
                You can see it in the formulas. Skin Support carries 99&nbsp;mg of
                hyaluronic acid, where many beauty gummies use around 5&nbsp;mg, plus
                200&nbsp;mg of sea buckthorn extract, 200&nbsp;mg of rosehip and 140&nbsp;mg of grapeseed per serving. Immunity Support has
                600&nbsp;mg of spirulina, 400&nbsp;mg of giloy and 10&nbsp;mg of elemental zinc per serving. Both are sweetened with
                monk fruit instead of added sugar and set with fruit pectin instead of
                gelatin. Gelatin is made from animals; pectin comes from fruit, which keeps
                every NutriPanda gummy 100% vegan.
              </p>
            </div>

            <h3 className="font-heading mt-12 text-2xl font-bold tracking-tight text-[#121212] sm:text-3xl">
              Building it
            </h3>
            <div className="mt-4 space-y-5 text-base leading-relaxed text-[#3d3d3d] sm:text-lg">
              <p>
                Manufacturing came first: finding a GMP-certified facility that could fit
                real doses into a gummy without cutting corners. Then came the packaging.
                Every supplement on the shelf looked like a medicine, sold in the same kind
                of bottle. NutriPanda&apos;s hexagonal packs were designed to look like
                something you would want on your desk, not in a medicine cabinet.
              </p>
            </div>

            {/* Pull quote: the brand's own rule */}
            <blockquote className="my-12 rounded-lg border border-[#DCFDCC] bg-[#fff8e7] border-b-[1.5px] border-[#121212] px-6 py-8 sm:px-10 sm:py-10">
              <svg
                width="32"
                height="32"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#12BC00"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="mb-4"
                aria-hidden
              >
                <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
                <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
              </svg>
              <p className="font-heading text-xl leading-relaxed text-[#121212] sm:text-2xl">
                &ldquo;If it&apos;s not clean, it&apos;s not NutriPanda.&rdquo;
              </p>
              <p className="mt-3 text-sm font-semibold uppercase tracking-wider text-[#555]">
                The rule every formula has to pass
              </p>
            </blockquote>

            <h3 className="font-heading text-2xl font-bold tracking-tight text-[#121212] sm:text-3xl">
              Every dose. Verified.
            </h3>
            <p className="mt-4 text-base leading-relaxed text-[#3d3d3d] sm:text-lg">
              Saying &ldquo;clean&rdquo; is easy. So we made it checkable:
            </p>
            <ul className="mt-6 space-y-4">
              {QUALITY_FACTS.points.map((point) => (
                <li key={point.title} className="flex gap-3">
                  <span className="mt-1.5">
                    <CheckIcon />
                  </span>
                  <span className="text-base leading-relaxed text-[#3d3d3d] sm:text-lg">
                    <strong className="text-[#121212]">{point.title}.</strong> {point.body}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-base leading-relaxed text-[#3d3d3d] sm:text-lg">
              Buy direct on nutripanda.in or from our official NutriPanda store on Amazon.
              Either way, scan the QR on your pack to see that batch&apos;s lab report.
            </p>

            {/* Founder card */}
            <div
              id="founder"
              className="mt-12 flex flex-col gap-6 rounded-lg border border-[#121212]/10 bg-[#fff1cf] p-6 sm:flex-row sm:items-center sm:p-8"
            >
              {FOUNDER.photo && (
                <Image
                  src={FOUNDER.photo}
                  alt={`${FOUNDER.name}, ${FOUNDER.role} of NutriPanda`}
                  width={160}
                  height={160}
                  className="h-28 w-28 shrink-0 rounded-full object-cover sm:h-32 sm:w-32"
                />
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#555]">
                  Founded by
                </p>
                <p className="font-heading mt-1 text-2xl font-bold text-[#121212]">
                  {FOUNDER.name}
                </p>
                <p className="text-sm text-[#3d3d3d]">{FOUNDER.role}, NutriPanda · Jaipur</p>
                {FOUNDER.bio.map((line) => (
                  <p key={line} className="mt-3 text-base leading-relaxed text-[#3d3d3d]">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* In person */}
            <div className="mt-12">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#555]">In person</p>
              <h3 className="font-heading mt-1 text-2xl font-bold text-[#121212] sm:text-3xl">
                We&apos;d rather explain it face to face
              </h3>
              <p className="mt-3 text-base leading-relaxed text-[#3d3d3d]">
                At our stall, Vedant walks visitors through every dose on the pack and how to check the lab report. Ask us the same questions online: we answer every message.
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Image
                  src="/assets/about/stall-visitor-2.webp"
                  alt="Vedant talking two visitors through NutriPanda Skin and Immunity gummies at the NutriPanda stall"
                  width={2240}
                  height={1449}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="h-full w-full rounded-lg object-cover"
                />
                <Image
                  src="/assets/about/stall-visitor-1.webp"
                  alt="A visitor reading a NutriPanda pack while Vedant explains the ingredients"
                  width={2576}
                  height={1449}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  className="h-full w-full rounded-lg object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Mission / Vision — black band like homepage IngredientsSection */}
        <section className="bg-black py-16 sm:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/70">
                What drives us
              </span>
              <h2 className="font-heading mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Mission, then everything else.
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:gap-8">
              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-7 sm:p-9">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center text-white">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
                      <circle cx="12" cy="12" r="10" />
                      <circle cx="12" cy="12" r="6" />
                      <circle cx="12" cy="12" r="2" />
                    </svg>
                  </span>
                  <h3 className="font-heading text-xl font-bold text-white sm:text-2xl">
                    Our Mission
                  </h3>
                </div>
                <p className="text-base leading-relaxed text-white/70 sm:text-lg">
                  To make daily nutrition accessible, enjoyable, and transparent for every
                  Indian. We believe that when supplements taste great and are made with
                  clean ingredients, people stay consistent, and consistency is where real
                  health happens.
                </p>
              </div>

              <div className="rounded-lg border border-white/10 bg-white/[0.03] p-7 sm:p-9">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center text-white">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-7 w-7">
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </span>
                  <h3 className="font-heading text-xl font-bold text-white sm:text-2xl">
                    Our Vision
                  </h3>
                </div>
                <p className="text-base leading-relaxed text-white/70 sm:text-lg">
                  A world where taking your vitamins brings a smile, not a grimace.
                  India&apos;s most loved nutrition brand, one gummy at a time.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Values — numbered grid with icons */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-heading text-3xl font-bold tracking-tight text-[#121212] sm:text-4xl">
                What we stand for
              </h2>
              <p className="mt-3 text-base text-[#555] sm:text-lg">
                Four non-negotiables we built the brand around.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:mt-16 lg:grid-cols-4">
              {VALUES.map((item) => (
                <div
                  key={item.title}
                  className="group flex flex-col rounded-lg border border-[#121212]/10 bg-[#fff1cf] p-6 transition-colors hover:border-[#121212]/15 hover:bg-white sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center text-[#12BC00] [&>svg]:h-7 [&>svg]:w-7">
                      {item.icon}
                    </span>
                    <span className="font-heading text-2xl font-bold text-[#767676] transition-colors group-hover:text-[#121212] sm:text-3xl">
                      {item.number}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-bold text-[#121212] sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#555]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Built in India callout */}
        <section className="bg-[#fff1cf] py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full bg-[#c8f25a] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#2b2b2b]">
                  Built in India
                </span>
                <h2 className="font-heading mt-4 text-3xl font-bold tracking-tight text-[#121212] sm:text-4xl">
                  For Indian routines, Indian taste buds.
                </h2>
                <p className="mt-4 text-base leading-relaxed text-[#555] sm:text-lg">
                  We formulate, manufacture, and ship from India. Every batch is tested
                  for purity and potency before it reaches your door.
                </p>

                <ul className="mt-6 space-y-3">
                  {[
                    'FSSAI-certified manufacturing',
                    'Third-party lab tested batches',
                  ].map((point) => (
                    <li key={point} className="flex items-center gap-2.5">
                      <CheckIcon />
                      <span className="text-sm font-medium text-[#2b2b2b] sm:text-base">
                        {point}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="relative aspect-[4/5]">
                {/* Top-left gummy */}
                <div
                  className="absolute left-[8%] top-[12%] h-[35%] w-[40%]"
                  style={{ animation: 'float 6s ease-in-out infinite' }}
                >
                  <div className="relative h-full w-full" style={{ transform: 'rotate(-9deg)' }}>
                    <Image
                      src="/assets/gummy-green.png"
                      alt="Green NutriPanda gummy"
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 40vw, 200px"
                    />
                  </div>
                </div>
                {/* Bottom-right gummy, lifted a bit */}
                <div
                  className="absolute bottom-[18%] right-[8%] h-[35%] w-[40%]"
                  style={{ animation: 'float 7.5s ease-in-out infinite', animationDelay: '1.4s' }}
                  aria-hidden
                >
                  <div className="relative h-full w-full" style={{ transform: 'rotate(11deg)' }}>
                    <Image
                      src="/assets/gummy-green.png"
                      alt=""
                      fill
                      className="object-contain"
                      sizes="(max-width: 768px) 40vw, 200px"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section data-buy className="py-16 sm:py-24">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <h2 className="font-heading text-3xl font-bold tracking-tight text-[#121212] sm:text-4xl">
              Ready to try NutriPanda?
            </h2>
            <p className="mt-4 text-base text-[#555] sm:text-lg">
              Real doses, lab-tested batches and a gummy you&apos;ll look forward to.
            </p>
            {live.length > 0 && (
              <div className="mt-8">
                <BuyCards products={live} />
              </div>
            )}
            <Link
              href="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-10 py-3.5 text-sm font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-all hover:bg-[#b5e43f] active:scale-[0.98] sm:text-base"
            >
              Shop Now
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <ShopBar products={live} />
    </div>
  )
}
