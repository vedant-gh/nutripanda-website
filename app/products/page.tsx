import Link from 'next/link'
import ComboCards from '@/components/shop/ComboCards'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import { ProductTile } from '@/components/home/HomeProducts'
import { getAllProducts, getComingSoonProducts } from '@/lib/supabase/queries'
import { absoluteUrl, buildPageMetadata, SITE_URL } from '@/lib/seo'

export const metadata = buildPageMetadata({
  title: 'Shop Vegan Skin & Immunity Gummies | NutriPanda',
  description:
    "Shop NutriPanda's vegan skin and immunity gummies. Any 2 packs ₹50 off, free prepaid shipping. Made in India, lab tested, no added sugar or gelatin.",
  path: '/products',
})

// Statically generated and cached at the edge; refreshed every 5 minutes and
// immediately whenever content is changed through the admin API.
export const revalidate = 300

const TRUST_POINTS = [
  'Free shipping on prepaid orders',
  'Every batch lab tested',
  '100% vegan · no added sugar',
  'Made in India · FSSAI licensed',
]

export default async function ProductsPage() {
  const [products, comingSoon] = await Promise.all([
    getAllProducts(),
    getComingSoonProducts(),
  ])
  const liveIds = new Set(products.map((p) => p.id))
  const upcoming = comingSoon.filter((p) => !liveIds.has(p.id))

  const listed = [...products, ...comingSoon.filter((c) => !products.some((p) => p.id === c.id))]
  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${absoluteUrl('/products')}#collection`,
    url: absoluteUrl('/products'),
    name: 'NutriPanda vegan gummies',
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    publisher: { '@id': `${SITE_URL}/#organization` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: listed.length,
      itemListElement: listed.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: absoluteUrl(`/products/${encodeURIComponent(p.slug)}`),
        name: p.name,
      })),
    },
  }

  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <Navbar />

      <section className="border-b-[1.5px] border-[#121212] px-4 pb-12 pt-6 sm:px-6 sm:pb-16 sm:pt-8">
        <div className="mx-auto max-w-[1280px]">
          <nav aria-label="Breadcrumb" className="mb-6 text-[13px] text-[#555]">
            <Link href="/" className="hover:underline">Home</Link>
            <span className="mx-2" aria-hidden>/</span>
            <span className="font-semibold text-[#121212]">Shop</span>
          </nav>
          <h1 className="np-display text-[52px] sm:text-[80px] lg:text-[96px]">
            Shop all <em className="text-[#15803d]">gummies</em>
          </h1>
          <p className="mt-4 max-w-xl text-[17px] leading-relaxed sm:text-[19px]">
            Real ingredients at real doses, every one disclosed. Vegan, no added sugar, and lab tested every batch.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            {TRUST_POINTS.map((t) => (
              <li key={t} className="flex items-center gap-1.5 text-[14px] font-semibold">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#12BC00" strokeWidth="2.6" aria-hidden>
                  <path d="M5 12l5 5 9-10" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <main className="px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1280px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
            <h2 className="np-display text-[36px] sm:text-[52px]">
              In stock <em>now</em>
            </h2>
            <p className="text-[14px] font-semibold text-[#555]">
              {products.length} {products.length === 1 ? 'product' : 'products'} ready to ship
            </p>
          </div>

          {products.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:gap-7">
              {products.map((p, i) => (
                <ProductTile key={p.id} p={p} priority={i < 2} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border-[1.5px] border-dashed border-[#121212] bg-white py-16 text-center">
              <p className="text-[15px]">We are restocking. Check back soon.</p>
            </div>
          )}

          <ComboCards products={products} />

          {upcoming.length > 0 && (
            <section className="mt-20 sm:mt-24">
              <div className="mb-8">
                <h2 className="np-display text-[36px] sm:text-[52px]">
                  On the <em>way</em>
                </h2>
                <p className="mt-2 text-[15px] text-[#3d3d3d]">
                  {upcoming.length === 1
                    ? 'A new gummy is dropping soon. Be the first to know.'
                    : `${upcoming.length} new gummies dropping soon. Be the first to know.`}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {upcoming.map((p) => (
                  <ProductTile key={p.id} p={p} />
                ))}
              </div>
            </section>
          )}

          <div className="mt-20 grid grid-cols-1 gap-4 rounded-lg border-[1.5px] border-[#121212] bg-[#c8f25a] p-6 sm:grid-cols-3 sm:p-8">
            <div>
              <p className="np-display text-[28px]">Every dose, <em>disclosed</em></p>
              <p className="mt-1 text-[14px]">Every active and its exact mg, listed on each product page.</p>
            </div>
            <div>
              <p className="np-display text-[28px]">Scan the <em>QR</em></p>
              <p className="mt-1 text-[14px]">Read the NABL-accredited lab report for your batch.</p>
            </div>
            <div>
              <p className="np-display text-[28px]">No <em>angel dusting</em></p>
              <p className="mt-1 text-[14px]">Real doses, never a pinch just for the label.</p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
