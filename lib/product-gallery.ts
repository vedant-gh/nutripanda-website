import type { Product } from '@/types/supabase'

/**
 * Curated product-page galleries, in conversion order:
 * pack → in hand → benefits → key actives → why → all actives → vs others → nutrition.
 * Falls back to the images stored in Supabase for products without one.
 */
const GALLERIES: Record<string, string[]> = {
  skin: [
    '/assets/products/skin/00-hero.webp',
    '/assets/products/skin/01a-studio.webp',
    '/assets/products/skin/01-pack.webp',
    '/assets/products/skin/02-in-hand.webp',
    '/assets/products/skin/02b-real-pack.webp',
    '/assets/products/skin/03-benefits.webp',
    '/assets/products/skin/04-key-actives.webp',
    '/assets/products/skin/09-lab-tested.webp',
    '/assets/products/skin/05-why.webp',
    '/assets/products/skin/06-six-actives.webp',
    '/assets/products/skin/07-vs-others.webp',
    '/assets/products/skin/08-nutrition.webp',
  ],
  // Draft: built from the Immunity listing images. The live pack shot from
  // Supabase is shown first (see getProductGallery).
  immunity: [
    '/assets/products/immunity/00-hero.webp',
    '/assets/products/immunity/02-key-actives.webp',
    '/assets/products/immunity/07-lab-tested.webp',
    '/assets/products/immunity/03-benefits.webp',
    '/assets/products/immunity/04-why.webp',
    '/assets/products/immunity/05-vs-others.webp',
    '/assets/products/immunity/06-nutrition.webp',
    '/assets/products/immunity/07-back-of-pack.webp',
    '/assets/products/immunity/08-nutrition-label.webp',
  ],
}

function galleryKey(product: Pick<Product, 'slug' | 'name'>): string | null {
  const key = `${product.slug} ${product.name}`.toLowerCase()
  if (key.includes('skin')) return 'skin'
  if (key.includes('immun')) return 'immunity'
  return null
}

export function getProductGallery(product: Product): string[] {
  const key = galleryKey(product)
  if (key === 'immunity')
    return [
      GALLERIES.immunity[0],
      '/assets/products/immunity/01-studio.webp',
      ...(product.images?.slice(0, 1) ?? []),
      '/assets/products/immunity/01b-real-pack.webp',
      ...GALLERIES.immunity.slice(1),
    ]
  if (key && GALLERIES[key]) return GALLERIES[key]
  return product.images ?? []
}
