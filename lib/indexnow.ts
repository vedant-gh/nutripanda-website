import { SITE_URL } from '@/lib/seo'

// IndexNow tells Bing, Yandex, Seznam and Naver (and through Bing, ChatGPT and
// Copilot search) that a URL changed, so new blog posts are crawled in hours
// instead of weeks. Google does not use IndexNow; it reads the sitemap.
// The key is public by design: it must also be served at /<key>.txt.
export const INDEXNOW_KEY = 'ded734c94cca9fae9f48cf893aa0d083'

/** Ping IndexNow for site URLs. Never throws; failures are only logged. */
export async function pingIndexNow(paths: string[]): Promise<void> {
  // Only the production site should announce URLs.
  if (!SITE_URL.startsWith('https://nutripanda.in')) return
  const urlList = [...new Set(paths)].map((p) => `${SITE_URL}${p.startsWith('/') ? p : `/${p}`}`)
  if (urlList.length === 0) return
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok && res.status !== 202) {
      console.warn('[indexnow] ping returned', res.status)
    }
  } catch (error) {
    console.warn('[indexnow] ping failed', error)
  }
}

/** URLs to announce when a blog post is published or updated. */
export function blogPaths(slug: string): string[] {
  return [`/blog/${encodeURIComponent(slug)}`, '/blog', '/sitemap.xml']
}
