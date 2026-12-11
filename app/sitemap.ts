import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import {
  getAllProducts,
  getComingSoonProducts,
  getPublishedBlogPosts,
} from "@/lib/supabase/queries";

// Regenerate at most hourly so new products/posts appear without a redeploy.
export const revalidate = 3600;

// Google ignores <changefreq> and <priority>, so they are not emitted.
// <lastmod> is only emitted when it reflects a real content change.

function validDate(value: string | null | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

function latest(dates: (Date | undefined)[]): Date | undefined {
  const valid = dates.filter((d): d is Date => d instanceof Date);
  if (valid.length === 0) return undefined;
  return new Date(Math.max(...valid.map((d) => d.getTime())));
}

function entry(path: string, lastModified?: Date): MetadataRoute.Sitemap[number] {
  return {
    url: `${SITE_URL}${path}`,
    ...(lastModified ? { lastModified } : {}),
  };
}

// Content pages whose copy lives in code. /subscription is deliberately left
// out (noindex) until a subscription product launches.
const STATIC_PATHS = [
  "/about",
  "/guides/vegan-gummies-india",
  "/shipping",
  "/returns",
  "/terms",
  "/privacy",
  "/grievance",
  "/brand-protection",
  "/creator-terms",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries = STATIC_PATHS.map((path) => entry(path));

  // Live product + blog URLs. Never let a DB hiccup break the whole sitemap.
  try {
    const [active, coming, posts] = await Promise.all([
      getAllProducts(),
      getComingSoonProducts(),
      getPublishedBlogPosts(),
    ]);

    const productDates = new Map<string, Date | undefined>();
    for (const p of [...active, ...coming]) {
      productDates.set(p.slug, validDate(p.updated_at ?? p.created_at));
    }

    const productEntries = [...productDates].map(([slug, updated]) =>
      entry(`/products/${encodeURIComponent(slug)}`, updated)
    );

    const postDates = posts.map((post) => validDate(post.updated_at ?? post.published_at));
    const postEntries = posts.map((post, i) =>
      entry(`/blog/${encodeURIComponent(post.slug)}`, postDates[i])
    );

    const productsUpdated = latest([...productDates.values()]);
    const blogUpdated = latest(postDates);

    return [
      // Home and listing pages change when the products or posts they show change.
      entry("", latest([productsUpdated, blogUpdated])),
      entry("/products", productsUpdated),
      entry("/blog", blogUpdated),
      ...staticEntries,
      ...productEntries,
      ...postEntries,
    ];
  } catch (err) {
    console.error("sitemap: failed to load dynamic routes", err);
    return [entry(""), entry("/products"), entry("/blog"), ...staticEntries];
  }
}
