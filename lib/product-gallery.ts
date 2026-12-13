import type { Product } from '@/types/supabase'

/**
 * Curated product-page galleries, in conversion order:
 * pack → in hand → benefits → key actives → why → all actives → vs others → nutrition.
 * Falls back to the images stored in Supabase for products without one.
 */
const GALLERIES: Record<string, string[]> = {
  skin: [
    '/assets/products/skin/01-pack.webp',
    '/assets/products/skin/02-in-hand.webp',
    '/assets/products/skin/03-benefits.webp',
    '/assets/products/skin/04-key-actives.webp',
    '/assets/products/skin/05-why.webp',
    '/assets/products/skin/06-six-actives.webp',
    '/assets/products/skin/07-vs-others.webp',
    '/assets/products/skin/08-nutrition.webp',
  ],
}

function galleryKey(product: Pick<Product, 'slug' | 'name'>): string | null {
  const key = `${product.slug} ${product.name}`.toLowerCase()
  if (key.includes('skin')) return 'skin'
  return null
}

export function getProductGallery(product: Product): string[] {
  const key = galleryKey(product)
  if (key && GALLERIES[key]) return GALLERIES[key]
  return product.images ?? []
}
