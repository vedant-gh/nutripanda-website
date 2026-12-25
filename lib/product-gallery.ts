import type { Product } from '@/types/supabase'

/**
 * Curated product-page galleries, in conversion order:
 * pack → in hand → benefits → key actives → why → all actives → vs others → nutrition.
 * Falls back to the images stored in Supabase for products without one.
 */
const GALLERIES: Record<string, string[]> = {
  // Order: product, problem, solution, how it works, proof, then real pack shots.
  skin: [
    '/assets/products/skin/00-hero.webp', // 1. Product
    '/assets/products/skin/05-why.webp', // 2. Problem
    '/assets/products/skin/03-benefits.webp', // 3. Solution
    '/assets/products/skin/04-key-actives.webp', // 4. How: key actives
    '/assets/products/skin/06-six-actives.webp',
    '/assets/products/skin/09-lab-tested.webp', // 5. Proof
    '/assets/products/skin/07-vs-others.webp',
    '/assets/products/skin/08-nutrition.webp',
    '/assets/products/skin/02-in-hand.webp', // 6. Real pack: back
    '/assets/products/skin/10-mrp-label.webp', // MRP label
    '/assets/products/skin/01-pack.webp', // top view
  ],
  // Same story order as Skin.
  immunity: [
    '/assets/products/immunity/00-hero.webp', // 1. Product
    '/assets/products/immunity/04-why.webp', // 2. Problem
    '/assets/products/immunity/03-benefits.webp', // 3. Solution
    '/assets/products/immunity/02-key-actives.webp', // 4. How: key actives
    '/assets/products/immunity/07-lab-tested.webp', // 5. Proof
    '/assets/products/immunity/05-vs-others.webp',
    '/assets/products/immunity/06-nutrition.webp',
    '/assets/products/immunity/07-back-of-pack.webp', // 6. Real pack: back
    '/assets/products/immunity/08-nutrition-label.webp', // MRP label
    '/assets/products/immunity/01-top.webp', // top view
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
      ...GALLERIES.immunity.slice(1),
    ]
  if (key && GALLERIES[key]) return GALLERIES[key]
  return product.images ?? []
}
