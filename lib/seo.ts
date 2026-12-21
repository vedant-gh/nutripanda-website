import type { Metadata } from 'next'

// Central SEO/GEO constants + metadata/JSON-LD builders for NutriPanda.
// Keep SEO URL and brand data here so crawlers never receive conflicting values.

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://nutripanda.in'
).replace(/\/+$/, '')

export const SITE_NAME = 'NutriPanda'
export const LEGAL_NAME = 'Nutripanda Lifecare LLP'
export const CONTACT_EMAIL = 'contact@nutripanda.in'
// As printed on the pack, under Nutripanda LifeCare LLP.
export const CONTACT_PHONE = '+91 95874 40311'
export const REGISTERED_ADDRESS = 'B-21, Bhan Nagar, Queens Road, Jaipur, Rajasthan 302021'
/**
 * Full Immunity report from FARE Labs (NABL TC-5503), 5 Nov 2025. The QR code on
 * the pack leads to the same file. It covers one tested sample: nutrition, added
 * sugar, phycocyanin and beta carotene. It does not measure spirulina, giloy or
 * zinc, so don't write copy that says a lab verified those doses.
 */
export const IMMUNITY_LAB_REPORT_URL =
  'https://drive.google.com/file/d/1FANclYR2isjORJwSdPLFeoTWft5JcgNt/view'
export const TAGLINE = 'Nutrition that fits your lifestyle.'

export const SITE_DESCRIPTION =
  'NutriPanda makes premium daily-wellness gummies in India — 100% vegan, FSSAI-compliant, and made with label-declared doses and no added sugar. Tested by an NABL-accredited lab. Free shipping on prepaid orders.'

export const KEYWORDS = [
  'nutrition gummies India',
  'vegan vitamin gummies',
  'immunity gummies',
  'daily wellness supplements',
  'sugar-free gummies',
  'FSSAI certified gummies',
  'skin care gummies',
  'NutriPanda',
]

// Social / authority profiles (Organization sameAs).
export const SAME_AS = ['https://instagram.com/nutripanda_og']

// Default 1200×630 social-share image (redesign).
export const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/og-image.jpg`
export const LOGO_URL = `${SITE_URL}/assets/logo-main.png`

/** Absolute URL for a site-relative path. */
export function absoluteUrl(path = '/'): string {
  return new URL(path, `${SITE_URL}/`).toString()
}

export interface SocialImage {
  url: string
  alt: string
  width?: number
  height?: number
}

export interface PageMetadataOptions {
  /** A complete, human-readable title. The helper marks it absolute. */
  title: string
  description: string
  path: string
  image?: SocialImage
}

export const DEFAULT_SOCIAL_IMAGE: SocialImage = {
  url: DEFAULT_OG_IMAGE,
  width: 1200,
  height: 630,
  alt: 'NutriPanda: gummies with nothing to hide',
}

/** Build consistent canonical, Open Graph, and X/Twitter metadata for a page. */
export function buildPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_SOCIAL_IMAGE,
}: PageMetadataOptions): Metadata {
  const canonicalUrl = absoluteUrl(path)
  const socialImage = { ...image, url: absoluteUrl(image.url) }

  return {
    // Callers pass complete titles (many include the brand), so do not apply the
    // root title template a second time.
    title: { absolute: title },
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: canonicalUrl,
      siteName: SITE_NAME,
      title,
      description,
      images: [socialImage],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [socialImage.url],
    },
  }
}

// ── Site-wide JSON-LD ──

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: SITE_NAME,
  legalName: LEGAL_NAME,
  url: SITE_URL,
  logo: LOGO_URL,
  image: DEFAULT_OG_IMAGE,
  description: SITE_DESCRIPTION,
  email: CONTACT_EMAIL,
  slogan: TAGLINE,
  sameAs: SAME_AS,
  areaServed: { '@type': 'Country', name: 'India' },
  address: {
    '@type': 'PostalAddress',
    addressCountry: 'IN',
    addressRegion: 'Rajasthan',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    email: CONTACT_EMAIL,
    contactType: 'customer support',
    areaServed: 'IN',
    availableLanguage: ['English', 'Hindi'],
  },
} as const

export const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  inLanguage: 'en-IN',
  publisher: { '@id': `${SITE_URL}/#organization` },
} as const
