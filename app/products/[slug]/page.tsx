import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import ProductHero from '@/components/product-detail/ProductHero'
import { getProductGallery } from '@/lib/product-gallery'
import TrackProductView from '@/components/product-detail/TrackProductView'
import ProductStory from '@/components/product-detail/ProductStory'
import { getProductContent } from '@/lib/product-content'
import { getProductBySlug, getAllProducts } from '@/lib/supabase/queries'
import { absoluteUrl, buildPageMetadata } from '@/lib/seo'
import { formatPrice } from '@/lib/utils/format'
import type { Product, Ingredient } from '@/types/supabase'

// Always render from the live database so product/status changes show immediately.
export const dynamic = 'force-dynamic'

// ── Trust badge icons (inline SVG) ──

const BADGE_ICONS: Record<string, { label: string; icon: React.ReactNode }> = {
  FSSAI: {
    label: 'FSSAI Certified',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  NoSugar: {
    label: 'No Added Sugar',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
      </svg>
    ),
  },
  TransFatFree: {
    label: 'Trans Fat Free',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  AntioxidantRich: {
    label: 'Antioxidant Rich',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
  },
  Vegetarian: {
    label: '100% Vegan',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 8c.7-1 1-2.2 1-3.5C18 2 16 0 16 0s-2 2-2 4.5c0 1.3.3 2.5 1 3.5" />
        <path d="M12 19c-4.4 0-8-1.8-8-4V9c0 2.2 3.6 4 8 4s8-1.8 8-4v6c0 2.2-3.6 4-8 4z" />
        <path d="M12 13c4.4 0 8-1.8 8-4s-3.6-4-8-4-8 1.8-8 4 3.6 4 8 4z" />
      </svg>
    ),
  },
}

// ── SEO Metadata ──

interface PageProps {
  params: Promise<{ slug: string }>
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

  const title = product.seo_title ?? `${product.name} | NutriPanda`
  const description =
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

function TrustBadgesRow({
  badges,
  colorTheme,
}: {
  badges: string[]
  colorTheme: string | null
}) {
  void colorTheme
  return (
    <div className="flex flex-wrap justify-center gap-8 sm:gap-12">
      {badges.map((badge) => {
        const config = BADGE_ICONS[badge]
        if (!config) return null
        return (
          <div key={badge} className="flex flex-col items-center gap-2">
            <div className="text-[#12BC00]">{config.icon}</div>
            <span className="text-center text-[13px] font-semibold">
              {config.label}
            </span>
          </div>
        )
      })}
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
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            sizes="(max-width: 640px) 100vw, 400px"
          />
        )}
        {product.is_coming_soon && (
          <span className="absolute left-3 top-3 rounded-full bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#fff8e7]">Coming soon</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-5">
        <h3 className="text-[19px] font-extrabold uppercase leading-tight">{product.name}</h3>
        {product.short_description && (
          <p className="line-clamp-2 text-[14px] leading-relaxed text-[#3d3d3d]">{product.short_description}</p>
        )}
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="np-num text-[22px]">{formatPrice(product.price)}</span>
          {product.compare_at_price && product.compare_at_price > product.price && (
            <span className="text-[14px] text-[#666] line-through">{formatPrice(product.compare_at_price)}</span>
          )}
          <span className="ml-auto text-[13px] font-extrabold uppercase tracking-[0.08em] underline underline-offset-4">View</span>
        </div>
      </div>
    </Link>
  )
}

// ── JSON-LD Structured Data ──

function ProductJsonLd({ product }: { product: Product }) {
  const productUrl = absoluteUrl(`/products/${encodeURIComponent(product.slug)}`)
  const productImages = getProductGallery(product)
    .filter((image) => !image.includes('placehold.co'))
    .map((image) => (image.startsWith('/') ? absoluteUrl(image) : image))
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    url: productUrl,
    name: product.name,
    description: product.short_description ?? product.description ?? '',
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
      seller: {
        '@type': 'Organization',
        name: 'NutriPanda',
      },
    },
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

  const allProducts = await getAllProducts()
  const relatedProducts = allProducts.filter((p) => p.id !== product.id)
  const content = getProductContent(product.slug)

  return (
    <div className="min-h-screen bg-[#fff8e7] text-[#121212]">
      <ProductJsonLd product={product} />
      <TrackProductView
        productId={product.id}
        productName={product.name}
        price={product.price}
        colorTheme={product.color_theme}
        slug={product.slug}
      />
      <Navbar />

      {/* Breadcrumbs */}
      <div className="mx-auto max-w-[1280px] px-4 py-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-[#555]">
          <Link href="/" className="hover:underline">Home</Link>
          <span className="mx-2" aria-hidden>/</span>
          <Link href="/products" className="hover:underline">Shop</Link>
          <span className="mx-2" aria-hidden>/</span>
          <span className="font-semibold text-[#121212]">{product.name}</span>
        </nav>
      </div>

      {/* Hero: image + info + add to cart */}
      <ProductHero product={{ ...product, images: getProductGallery(product) }} />

      {/* Ingredients */}
      {product.ingredients && product.ingredients.length > 0 && (
        <section id="ingredients" className="scroll-mt-20 border-t-[1.5px] border-[#121212] bg-[#fff1cf] px-4 py-16 sm:px-6 sm:py-20">
          <div className="mx-auto max-w-[1280px]">
            <h2 className="np-display mb-8 text-[40px] sm:text-[60px]">
              What&apos;s <em>inside</em>
            </h2>
            <p className="-mt-4 mb-8 text-[15px] text-[#3d3d3d]">Every dose per serving, exactly as printed on the pack.</p>
            <IngredientsSection
              ingredients={product.ingredients}
              colorTheme={product.color_theme}
            />
          </div>
        </section>
      )}

      {/* Why, how to take, who it's for, quality proof, FAQs */}
      {content && <ProductStory productName={product.name} content={content} />}

      {/* Trust Badges */}
      {product.trust_badges && product.trust_badges.length > 0 && (
        <section className="px-4 py-14 sm:px-6">
          <div className="mx-auto max-w-[1280px]">
            <h2 className="np-display mb-8 text-center text-[36px] sm:text-[48px]">
              Quality you can <em>check</em>
            </h2>
            <TrustBadgesRow
              badges={product.trust_badges}
              colorTheme={product.color_theme}
            />
          </div>
        </section>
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
