import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/archivo/wdth-italic.css";
import "@fontsource-variable/inter";
import HomeHeader from "@/components/home/HomeHeader";
import HomeProducts from "@/components/home/HomeProducts";
import HomeNewsletter from "@/components/home/HomeNewsletter";
import {
  HomeHero,
  HomeBand,
  HomePlaybook,
  HomeGoals,
  HomeSpotlights,
  HomeFounder,
  HomeProof,
  HomeGram,
  HomeFAQ,
  HomeFooter,
} from "@/components/home/HomeSections";
import { productExtras } from "@/components/home/product-extras";
import {
  getFeaturedProducts,
  getComingSoonProducts,
} from "@/lib/supabase/queries";
import { FAQS } from "@/lib/faq-data";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "NutriPanda | Clean Nutrition Gummies Made in India",
  description:
    "Discover clean, vegan nutrition gummies made in India with real ingredients, no added sugar, no gelatin, and effective everyday doses.",
  path: "/",
});

export const dynamic = "force-dynamic";

// FAQPage structured data — strongly favoured for AI-search citations and
// Google rich results. Built from the same source as the on-page FAQ.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.question,
    acceptedAnswer: { "@type": "Answer", text: f.answer },
  })),
};

export default async function Home() {
  const [featured, comingSoon] = await Promise.all([
    getFeaturedProducts(),
    getComingSoonProducts(),
  ]);

  // Best Sellers = live featured products, followed by coming-soon teasers
  const featuredIds = new Set(featured.map((p) => p.id));
  const products = [
    ...featured,
    ...comingSoon.filter((p) => !featuredIds.has(p.id)),
  ];

  const live = featured.filter((p) => !p.is_coming_soon);
  const immunity = live.find((p) => productExtras(p).kind === "immunity");
  const skin = live.find((p) => productExtras(p).kind === "skin");

  return (
    <div className="np-home min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HomeHeader />
      <main>
        <HomeHero />
        <HomeBand />
        <HomeProducts products={products} />
        <HomePlaybook />
        <HomeGoals />
        <HomeSpotlights immunity={immunity} skin={skin} />
        <HomeFounder />
        <HomeProof />
        <HomeGram />
        <HomeFAQ />
      </main>
      <HomeNewsletter />
      <HomeFooter />
    </div>
  );
}
