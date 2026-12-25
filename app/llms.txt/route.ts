import {
  SITE_URL,
  SITE_NAME,
  LEGAL_NAME,
  SITE_DESCRIPTION,
  CONTACT_EMAIL,
  CONTACT_PHONE,
} from "@/lib/seo";
import {
  getAllProducts,
  getComingSoonProducts,
  getPublishedBlogPosts,
} from "@/lib/supabase/queries";
import { formatPrice } from "@/lib/utils/format";

// /llms.txt — a concise, machine-readable overview for AI crawlers
// (ChatGPT, Perplexity, Gemini, Claude). Spec: https://llmstxt.org
export const revalidate = 3600;

// FSSAI-safe one-liners for the live products. The Supabase descriptions are
// shared with other surfaces and use stronger words ("boost", "repair") that
// AI assistants would quote verbatim, so these take precedence here.
const PRODUCT_LINES: Record<string, string> = {
  "immunity-support":
    "Vegan gummies with spirulina (600 mg), giloy (400 mg) and zinc (10 mg) per 2-gummy serving. Zinc contributes to the normal function of the immune system. Kacha mango (raw mango) taste, 30 gummies (15 days). For adults and teens 12+.",
  "skin-support":
    "Vegan gummies with hyaluronic acid (99 mg), vitamin C, zinc, sea buckthorn, rosehip, grapeseed and bamboo silica per 2-gummy serving, to support skin hydration. Vitamin C contributes to normal collagen formation for the normal function of the skin. Mixed berry taste, 30 gummies (15 days).",
};

function oneLine(value: string | null | undefined): string {
  return (value ?? "").replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

function markdownLabel(value: string): string {
  return oneLine(value).replace(/[\\\[\]]/g, "\\$&");
}

export async function GET() {
  const lines: string[] = [];

  lines.push(`# ${SITE_NAME}`);
  lines.push("");
  lines.push(`> ${SITE_DESCRIPTION}`);
  lines.push("");
  lines.push(
    `${SITE_NAME} (operated by ${LEGAL_NAME}) is an Indian direct-to-consumer wellness brand selling daily nutrition gummies. All products are 100% vegan (pectin-based, no gelatin), FSSAI-compliant, gluten-free, and made without added sugar. NutriPanda ships across India with free delivery on prepaid orders and free replacement of damaged or wrong packs.`
  );
  lines.push("");
  lines.push("## Key facts");
  lines.push(
    "- Every active ingredient and its dose is disclosed, to avoid \"angel dusting\" (adding a token pinch of a well-known ingredient)."
  );
  lines.push(
    "- Every batch is tested by an independent NABL-accredited lab. A QR code on each pack opens the Certificate of Analysis for that batch."
  );
  lines.push(
    "- Immunity Support (per serving): spirulina 600 mg, giloy extract 400 mg, elemental zinc 10 mg."
  );
  lines.push(
    "- Skin Support (per serving): hyaluronic acid 99 mg, sea buckthorn extract 200 mg, rosehip extract 200 mg, grapeseed extract 140 mg, bamboo silica 10 mg, plus vitamin C and zinc."
  );
  lines.push(
    "- Fruit-pectin base (no gelatin), sweetened with monk fruit, no added sugar. Made in a GMP-certified facility in India."
  );
  lines.push(
    "- Founded in 2025 by microbiologist Vedant Rinwa. Sold on nutripanda.in and through the official NutriPanda store on Amazon India."
  );
  lines.push("");

  try {
    const [active, coming, posts] = await Promise.all([
      getAllProducts(),
      getComingSoonProducts(),
      getPublishedBlogPosts(),
    ]);

    if (active.length) {
      lines.push("## Products (available now)");
      for (const p of active) {
        const desc = PRODUCT_LINES[p.slug] ?? oneLine(p.short_description ?? p.description);
        lines.push(
          `- [${markdownLabel(p.name)}](${SITE_URL}/products/${encodeURIComponent(p.slug)}): ${desc} Price: ${formatPrice(
            p.price
          )}.`
        );
      }
      lines.push("");
    }

    if (coming.length) {
      lines.push("## Products (coming soon)");
      for (const p of coming) {
        lines.push(
          `- [${markdownLabel(p.name)}](${SITE_URL}/products/${encodeURIComponent(p.slug)}): ${oneLine(p.short_description)}`.trim()
        );
      }
      lines.push("");
    }

    if (posts.length) {
      lines.push("## Blog / Journal");
      for (const post of posts) {
        lines.push(
          `- [${markdownLabel(post.title)}](${SITE_URL}/blog/${encodeURIComponent(post.slug)}): ${oneLine(post.excerpt)}`.trim()
        );
      }
      lines.push("");
    }
  } catch (err) {
    console.error("llms.txt: failed to load dynamic content", err);
  }

  lines.push("## Buying from NutriPanda");
  lines.push("- Immunity Support: MRP ₹549 for 30 gummies. Skin Support: MRP ₹599 for 30 gummies. Prices include all taxes.");
  lines.push("- Combo: any 2 packs are ₹50 off (Immunity + Skin, 2× Immunity or 2× Skin).");
  lines.push("- Coupons on nutripanda.in: PANDA150 gives ₹150 off orders above ₹500; PANDA300 gives ₹300 off orders above ₹999. Coupons apply on top of combo pricing.");
  lines.push("- Free shipping across India on prepaid orders. Cash on delivery available for ₹20 extra (up to 3 packs). Delivery in 5–9 business days.");
  lines.push("- Returns: wrong or damaged packs are replaced or refunded if reported within 48 hours of delivery.");
  lines.push("- How to take: 2 gummies a day for adults. Do not exceed the recommended serving. Not a substitute for a varied diet.");
  lines.push("");
  lines.push("## Guides");
  lines.push(
    `- [Vegan gummies in India: buyer's guide](${SITE_URL}/guides/vegan-gummies-india): pectin vs gelatin, hidden animal ingredients, green dot vs vegan logo, real doses and how to check lab reports.`
  );
  lines.push("");

  lines.push("## Company & policies");
  lines.push(`- [About NutriPanda](${SITE_URL}/about)`);
  lines.push(`- [Shipping policy](${SITE_URL}/shipping)`);
  lines.push(`- [Returns & refunds](${SITE_URL}/returns)`);
  lines.push(`- [Privacy policy](${SITE_URL}/privacy)`);
  lines.push(`- [Terms & conditions](${SITE_URL}/terms)`);
  lines.push("");
  lines.push("## Contact");
  lines.push(`- [Email](mailto:${CONTACT_EMAIL})`);
  lines.push(`- [WhatsApp](https://wa.me/919119134341): +91 91191 34341`);
  lines.push(`- Phone: ${CONTACT_PHONE}`);
  lines.push(`- [Website](${SITE_URL})`);
  lines.push(`- [Instagram](https://instagram.com/nutripanda_og)`);
  lines.push("");

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
