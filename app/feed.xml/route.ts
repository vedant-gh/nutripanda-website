import { getAllProducts } from '@/lib/supabase/queries'
import { getProductGallery } from '@/lib/product-gallery'
import { SITE_URL, absoluteUrl } from '@/lib/seo'
import type { Product } from '@/types/supabase'

// Product feed (Google Merchant Center RSS 2.0 format). Add it once in Merchant
// Center as a scheduled fetch of https://nutripanda.in/feed.xml and Google keeps
// prices, stock and images in sync for free listings, AI Overviews, AI Mode and
// Gemini. The same file can be offered to other shopping surfaces (OpenAI's
// direct product feed programme, Bing Merchant Center).
// Claims stay FSSAI-safe: "supports", no cure or prevention wording.
export const revalidate = 3600

// Barcode (GTIN/EAN-13) printed on each box. Leave empty until confirmed from the
// pack; without it the feed identifies items by brand + MPN instead.
const GTIN: Record<string, string> = {
  'skin-support': '',
  'immunity-support': '',
}

type FeedCopy = {
  title: string
  description: string
  highlights: string[]
  details: [section: string, name: string, value: string][]
}

const COPY: Record<string, FeedCopy> = {
  'skin-support': {
    title: 'NutriPanda Skin Support Gummies, Vegan, Hyaluronic Acid + Vitamin C + Zinc, Mixed Berry, 30 Gummies',
    description:
      'Vegan, pectin-based skin gummies made in India. Each serving of 2 gummies has Hyaluronic Acid, Vitamin C, Zinc, Sea Buckthorn (200 mg), Rosehip (200 mg), Grapeseed (140 mg) and Bamboo Silica (10 mg) to support skin hydration and normal skin. Vitamin C contributes to normal collagen formation for the normal function of the skin; zinc contributes to the maintenance of normal skin. Mixed berry taste, no added sugar, gelatin-free. Lab tested. 30 gummies (15 days at 2 a day).',
    highlights: [
      'Vegan and gelatin-free, made with pectin',
      'Hyaluronic Acid, Vitamin C and Zinc in every serving',
      'Sea Buckthorn, Rosehip, Grapeseed and Bamboo Silica',
      'Mixed berry taste with no added sugar',
      'Lab tested, made in India',
    ],
    details: [
      ['Pack', 'Count', '30 gummies'],
      ['Pack', 'Serving', '2 gummies a day'],
      ['Taste', 'Flavour', 'Mixed berry'],
      ['Diet', 'Suitable for', 'Vegan'],
      ['Ingredients', 'Key actives', 'Hyaluronic Acid, Vitamin C, Zinc, Sea Buckthorn, Rosehip, Grapeseed, Bamboo Silica'],
    ],
  },
  'immunity-support': {
    title: 'NutriPanda Immunity Support Gummies, Vegan, Spirulina + Giloy + Zinc, Kacha Mango, 30 Gummies',
    description:
      'Vegan, pectin-based immunity gummies made in India. Each serving of 2 gummies has Spirulina (600 mg), Giloy extract (400 mg) and Zinc. Zinc contributes to the normal function of the immune system. Kacha mango taste with natural flavours, no added sugar, gelatin-free. Lab tested. 30 gummies (15 days at 2 a day). Adults and 12+.',
    highlights: [
      'Vegan and gelatin-free, made with pectin',
      'Spirulina 600 mg and Giloy 400 mg per serving',
      'Zinc supports the normal function of the immune system',
      'Kacha mango taste with natural flavours, no added sugar',
      'Lab tested, made in India',
    ],
    details: [
      ['Pack', 'Count', '30 gummies'],
      ['Pack', 'Serving', '2 gummies a day'],
      ['Taste', 'Flavour', 'Kacha mango'],
      ['Diet', 'Suitable for', 'Vegan'],
      ['Ingredients', 'Key actives', 'Spirulina, Giloy extract, Zinc'],
    ],
  },
}

function esc(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function tag(name: string, value: string | undefined | null): string {
  return value ? `<g:${name}>${esc(value)}</g:${name}>` : ''
}

function item(product: Product): string {
  const copy = COPY[product.slug]
  const link = absoluteUrl(`/products/${encodeURIComponent(product.slug)}`)
  // Only real pack photos: Merchant Center disapproves images with text overlays,
  // so the infographic slides in the gallery stay out of the feed.
  const images = getProductGallery(product)
    .filter((src) => !src.includes('placehold.co'))
    .filter((src) => /(00-hero|all-sides|mrp-label|nutrition-label|01-top)/.test(src))
    .map((src) => (src.startsWith('/') ? absoluteUrl(src) : src))
  const availability =
    product.is_coming_soon ? 'preorder' : product.inventory_count > 0 ? 'in_stock' : 'out_of_stock'
  const gtin = GTIN[product.slug]

  return [
    '<item>',
    tag('id', product.slug),
    `<title>${esc(copy?.title ?? `NutriPanda ${product.name}`)}</title>`,
    `<description>${esc(copy?.description ?? product.short_description ?? product.description ?? product.name)}</description>`,
    `<link>${esc(link)}</link>`,
    tag('image_link', images[0]),
    ...images.slice(1, 11).map((src) => tag('additional_image_link', src)),
    tag('availability', availability),
    tag('price', `${(product.price / 100).toFixed(2)} INR`),
    tag('condition', 'new'),
    tag('brand', 'NutriPanda'),
    gtin ? tag('gtin', gtin) : tag('mpn', `NP-${product.slug}`),
    // Health & Beauty > Health Care > Fitness & Nutrition > Vitamins & Supplements
    tag('google_product_category', '525'),
    tag('product_type', `Vitamins & Supplements > Gummies > ${product.name}`),
    tag('age_group', 'adult'),
    '<g:shipping>',
    tag('country', 'IN'),
    tag('service', 'Standard (prepaid)'),
    tag('price', '0.00 INR'),
    tag('min_handling_time', '1'),
    tag('max_handling_time', '2'),
    tag('min_transit_time', '4'),
    tag('max_transit_time', '7'),
    '</g:shipping>',
    ...(copy?.highlights ?? []).map((h) => tag('product_highlight', h)),
    ...(copy?.details ?? []).map(
      ([section, name, value]) =>
        `<g:product_detail>${tag('section_name', section)}${tag('attribute_name', name)}${tag('attribute_value', value)}</g:product_detail>`,
    ),
    '</item>',
  ].join('')
}

export async function GET() {
  let products: Product[] = []
  try {
    products = (await getAllProducts()).filter((p) => !p.is_coming_soon)
  } catch (error) {
    console.error('[feed] failed to load products', error)
    return new Response('Feed temporarily unavailable', { status: 503 })
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">',
    '<channel>',
    '<title>NutriPanda</title>',
    `<link>${esc(SITE_URL)}</link>`,
    '<description>Vegan skin and immunity gummies made in India</description>',
    ...products.map(item),
    '</channel>',
    '</rss>',
  ].join('\n')

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=0, s-maxage=3600',
    },
  })
}
