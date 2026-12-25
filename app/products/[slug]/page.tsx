import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ProductHero from '@/components/product-detail/ProductHero'
import { getProductGallery } from '@/lib/product-gallery'
import TrackProductView from '@/components/product-detail/TrackProductView'
import ProductStory, { ProductPainPoints } from '@/components/product-detail/ProductStory'
import ProductReviews from '@/components/product-detail/ProductReviews'
import { getProductContent } from '@/lib/product-content'
import { ProductHowToUse, ProductLabNumbers } from '@/components/product-detail/ProductMore'
import ComboCards from '@/components/shop/ComboCards'
import { productExtras } from '@/components/home/product-extras'
import {
  getProductBySlug,
  getAllProducts,
  getProductReviews,
  summarizeReviews,
} from '@/lib/supabase/queries'
import { absoluteUrl, buildPageMetadata, SITE_URL } from '@/lib/seo'
import { formatPrice } from '@/lib/utils/format'
import type { Product, Ingredient, ProductReview, ReviewSummary } from '@/types/supabase'

// Statically generated and cached at the edge; refreshed every 5 minutes and
// immediately whenever content is changed through the admin API.
export const revalidate = 300

// Render each page on its first visit, then serve it from the cache (ISR).
// Without this, Next.js renders these dynamic routes on every request.
export async function generateStaticParams() {
  return []
}

// ── SEO Metadata ──

interface PageProps {
  params: Promise<{ slug: string }>
}

// Search snippets for the live SKUs. Search Console showed these pages appearing
// hundreds of times for "skin gummies" / "immunity gummies" with almost no clicks,
// so the titles lead with the searched phrase and the descriptions carry price,
// taste and shipping. Kept here (not in Supabase) because the rows are shared.
// Titles stay within ~60 characters and descriptions within ~155.
const SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  'skin-support': {
    title: 'Vegan Skin Gummies: Hyaluronic Acid + Vitamin C | NutriPanda',
    description:
      'Vegan skin gummies with Hyaluronic Acid, Vitamin C & Zinc to support skin hydration. Mixed berry, 30 gummies for ₹599. Lab tested, free prepaid shipping.',
  },
  'immunity-support': {
    title: 'Vegan Immunity Gummies: Spirulina, Giloy & Zinc | NutriPanda',
    description:
      'Vegan immunity gummies with Spirulina, Giloy & Zinc to support your immune system. Kacha mango taste, 30 gummies for ₹549. Lab tested, free prepaid shipping.',
  },
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) {
    return {
      title: { absolute: 'Product Not Found | NutriPanda' },
      robots: { index: false, follow: false },
    }
  }

  const override = SEO_OVERRIDES[product.slug]
  const title = override?.title ?? product.seo_title ?? `${product.name} | NutriPanda`
  const description =
    override?.description ??
    product.seo_description ??
    product.short_description ??
    product.description ??
    `Shop ${product.name} from NutriPanda, clean nutrition gummies made in India.`
  const productImage = product.images?.find((image) => !image.includes('placehold.co'))

  return buildPageMetadata({
    title,
    description,
    path: `/products/${encodeURIComponent(product.slug)}`,
    image: productImage ? { url: productImage, alt: product.name } : undefined,
  })
}

// The product rows in Supabase are shared with the live site, so corrections for
// the new site are applied here. Amounts are per serving of 2 gummies; the pack
// lists spirulina (300 mg) and giloy (200 mg) per gummy. Skin Support per gummy:
// sea buckthorn 100 mg, rosehip 100 mg, grapeseed 70 mg, bamboo silica 5 mg. Descriptions stay within
// what a supplement may claim: no "fights infection" or "fights inflammation".
const INGREDIENT_FIXES: Record<string, Partial<Ingredient>> = {
  spirulina: {
    amount: '600',
    unit: 'mg',
    description: 'A blue-green algae that naturally contains protein, beta carotene and phycocyanin, its blue pigment.',
  },
  'giloy extract': {
    amount: '400',
    unit: 'mg',
    description: 'Tinospora cordifolia, a climbing plant used in Ayurveda for generations.',
  },
  'elemental zinc': {
    description: 'An essential mineral that contributes to the normal function of the immune system.',
  },
  'hyaluronic acid': { description: 'A molecule found naturally in skin that holds on to water. Included for hydration support.' },
  'vitamin c': { description: 'Contributes to normal collagen formation for the normal function of the skin.' },
  zinc: { description: 'Contributes to the maintenance of normal skin.' },
  'sea buckthorn extract': { amount: '200', unit: 'mg' },
  'rosehip extract': { amount: '200', unit: 'mg', description: 'From the fruit of the rose plant, a natural source of antioxidants.' },
  'grapeseed extract': { amount: '140', unit: 'mg', description: 'A plant extract that naturally contains polyphenols.' },
  'bamboo silica': { amount: '10', unit: 'mg', description: 'A plant source of silica, from bamboo extract.' },
}

function correctedIngredients(slug: string, ingredients: Ingredient[]): Ingredient[] {
  const list = ingredients.map((ing) => ({
    ...ing,
    ...INGREDIENT_FIXES[(ing.name ?? '').trim().toLowerCase()],
  }))
  // The database row for Skin Support is missing one of its headline actives.
  if (slug === 'skin-support' && !list.some((i) => /sea buckthorn/i.test(i.name ?? ''))) {
    list.splice(1, 0, {
      ...list[0],
      name: 'Sea Buckthorn Extract',
      amount: '200',
      unit: 'mg',
      description: 'From an orange Himalayan berry, a natural source of omega-7 fatty acids.',
    })
  }
  return list
}

// ── Sub-sections ──

function IngredientsSection({
  ingredients,
  colorTheme,
}: {
  ingredients: Ingredient[]
  colorTheme: string | null
}) {
  void colorTheme
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {ingredients.map((ing, i) => (
        <div key={i} className="flex flex-col gap-2 rounded-lg border-[1.5px] border-[#121212] bg-white p-5">
          {ing.amount && (
            <span className="np-num text-[28px] leading-none">
              {ing.amount}
              {ing.unit}
            </span>
          )}
          <h3 className="text-[17px] font-extrabold uppercase tracking-[0.02em]">{ing.name}</h3>
          <p className="text-[15px] leading-relaxed text-[#3d3d3d]">{ing.description}</p>
        </div>
      ))}
    </div>
  )
}

function RelatedProductCard({ product }: { product: Product }) {
  const url = getProductGallery(product)[0] ?? product.images?.[0]
  const hasImage = !!url && !url.includes('placehold.co')
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border-[1.5px] border-[#121212] bg-white"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-[#f6f4ee]">
        {hasImage && (
          <Image
            src={url!}
            alt={product.name}
            fill
            className={`${url!.startsWith('/assets/products/') ? 'object-cover' : 'object-contain p-5'} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
            sizes="(max-width: 640px) 100vw, 400px"
          />
        )}
        {product.is_coming_soon && (
          <span className="absolute left-3 top-3 rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#fff8e7]">Coming soon</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <h3 className="text-[19px] font-extrabold uppercase leading-tight">{product.name}</h3>
        {(productExtras(product).line ?? product.short_description) && (
          <p className="line-clamp-2 text-[14px] leading-relaxed text-[#3d3d3d]">{productExtras(product).line ?? product.short_description}</p>
        )}
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="np-num text-[22px]">{formatPrice(product.price).replace(/\.00$/, '')}</span>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="text-[14px] text-[#666] line-through">{formatPrice(product.compare_at_price).replace(/\.00$/, '')}</span>
          )}
          <span className="ml-auto text-[13px] font-extrabold uppercase tracking-[0.08em] underline underline-offset-4">View</span>
        </div>
      </div>
    </Link>
  )
}

// ── JSON-LD Structured Data ──

function ProductJsonLd({
  product,
  reviews = [],
  summary,
}: {
  product: Product
  reviews?: ProductReview[]
  summary?: ReviewSummary
}) {
  const productUrl = absoluteUrl(`/products/${encodeURIComponent(product.slug)}`)
  const productImages = getProductGallery(product)
    .filter((image) => !image.includes('placehold.co'))
    .map((image) => (image.startsWith('/') ? absoluteUrl(image) : image))
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${productUrl}#product`,
    url: productUrl,
    name: product.name,
    description: SEO_OVERRIDES[product.slug]?.description ?? product.short_description ?? product.description ?? '',
    image: productImages.length > 0 ? productImages : undefined,
    sku: product.slug,
    category: product.category ?? 'Wellness Supplements',
    brand: {
      '@type': 'Brand',
      name: 'NutriPanda',
    },
    offers: {
      '@type': 'Offer',
      url: productUrl,
      price: (product.price / 100).toFixed(2),
      priceCurrency: 'INR',
      priceValidUntil: '2027-12-31',
      availability: product.is_coming_soon
        ? 'https://schema.org/PreOrder'
        : product.inventory_count > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
      seller: { '@id': `${SITE_URL}/#organization` },
      // Matches /shipping and /returns: free prepaid delivery across India in
      // 5–9 business days; returns only for wrong or damaged items reported
      // within 48 hours of delivery.
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'INR' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 1, maxValue: 2, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 4, maxValue: 7, unitCode: 'DAY' },
        },
      },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'IN',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: 2,
        returnMethod: 'https://schema.org/ReturnByMail',
        returnFees: 'https://schema.org/FreeReturn',
        merchantReturnLink: absoluteUrl('/returns'),
      },
    },
    countryOfOrigin: { '@type': 'Country', name: 'India' },
    // Only real, published customer reviews — never placeholder ratings.
    ...(summary && summary.count > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: summary.average.toFixed(1),
            reviewCount: summary.count,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviews.slice(0, 5).map((r) => ({
            '@type': 'Review',
            author: { '@type': 'Person', name: r.reviewer_name },
            datePublished: r.created_at.slice(0, 10),
            reviewBody: r.body,
            reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
          })),
        }
      : {}),
  }

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: absoluteUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Products',
        item: absoluteUrl('/products'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: product.name,
        item: productUrl,
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(productJsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />
    </>
  )
}

// ── Main Page ──

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const [allProducts, reviews] = await Promise.all([
    getAllProducts(),
    getProductReviews(product.id),
  ])
  const reviewSummary = summarizeReviews(reviews)
  const relatedProducts = allProducts.filter((p) => p.id !== product.id)
  const content = getProductContent(product.slug)

  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <ProductJsonLd product={product} reviews={reviews} summary={reviewSummary} />
      <TrackProductView
        productId={product.id}
        productName={product.name}
        price={product.price}
        colorTheme={product.color_theme}
        slug={product.slug}
      />
      <Navbar />

      {/* Breadcrumbs */}
      <div className="px-4 py-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="mx-auto max-w-[1280px] text-[13px] text-[#555]">
          <Link href="/" className="hover:underline">Home</Link>
          <span className="mx-2" aria-hidden>/</span>
          <Link href="/products" className="hover:underline">Shop</Link>
          <span className="mx-2" aria-hidden>/</span>
          <span className="font-semibold text-[#121212]">{product.name}</span>
        </nav>
      </div>

      {/* Hero: image + info + add to cart */}
      <ProductHero product={{ ...product, images: getProductGallery(product) }} reviewSummary={reviewSummary} />

      {/* Jump links: get to reviews, ingredients and proof without scrolling */}
      <nav aria-label="On this page" className="sticky top-[64px] z-30 sm:top-[68px] border-t-[1.5px] border-[#121212] bg-[#fff8e7]/95 backdrop-blur-sm">
        <ul className="mx-auto flex max-w-[1280px] gap-2 overflow-x-auto px-4 py-2.5 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden">
          {[
            ['#reviews', reviewSummary && reviewSummary.count > 0 ? `Reviews (${reviewSummary.count})` : 'Reviews'],
            ['#how-to-use', 'How to use'],
            ['#ingredients', 'Ingredients'],
            ['#lab-numbers', 'Lab results'],
            ['#faqs', 'FAQs'],
          ].map(([href, label]) => (
            <li key={href} className="flex-none">
              <a href={href} className="flex min-h-[40px] items-center rounded-full border-[1.5px] border-[#121212] bg-white px-4 text-[13px] font-bold hover:bg-[#c8f25a]">{label}</a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Customer reviews */}
      <ProductReviews
        productId={product.id}
        productName={product.name}
        reviews={reviews}
        summary={reviewSummary}
      />


      <ProductHowToUse kind={productExtras(product).kind} />

      {/* Pain points + who it's for */}
      {content && <ProductPainPoints content={content} />}

      {/* Ingredients */}
      {product.ingredients && product.ingredients.length > 0 && (
        <section id="ingredients" className="scroll-mt-20 border-t-[1.5px] border-[#121212] bg-[#fff1cf] px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-[1280px]">
            <h2 className="np-display mb-8 text-[40px] sm:text-[60px]">
              What&apos;s <em>inside</em>
            </h2>
            <p className="-mt-4 mb-8 text-[15px] text-[#3d3d3d]">{product.slug === 'immunity-support'
                ? 'Amounts are per serving of 2 gummies. The pack lists spirulina (300mg) and giloy (200mg) per gummy.'
                : 'Amounts are per serving of 2 gummies, where a dose is listed.'}</p>
            <IngredientsSection
              ingredients={correctedIngredients(product.slug, product.ingredients)}
              colorTheme={product.color_theme}
            />
          </div>
        </section>
      )}

      {/* Why, how to take, who it's for, quality proof, FAQs */}
      {content && <ProductLabNumbers content={content} />}

      {content && <ProductStory productName={product.name} content={content} />}

      {/* Save with a combo */}
      {!product.is_coming_soon && (
        <div className="border-t-[1.5px] border-[#121212] px-4 pb-16 sm:px-6 sm:pb-20">
          <div className="mx-auto max-w-[1280px]">
            <ComboCards products={[product, ...relatedProducts]} />
          </div>
        </div>
      )}

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="border-t-[1.5px] border-[#121212] px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-[1280px]">
            <h2 className="np-display mb-8 text-[40px] sm:text-[60px]">
              Pair it <em>with</em>
            </h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedProducts.slice(0, 3).map((p) => (
                <RelatedProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  )
}
