import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HomeProducts from "@/components/home/HomeProducts";
import ShopBar from "@/components/home/ShopBar";
import NewYearBanner from "@/components/NewYearBanner";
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
} from "@/components/home/HomeSections";
import { productExtras } from "@/components/home/product-extras";
import {
  getFeaturedProducts,
  getComingSoonProducts,
} from "@/lib/supabase/queries";
import { FAQS } from "@/lib/faq-data";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "NutriPanda: Vegan Skin & Immunity Gummies, Made in India",
  description:
    "Vegan, gelatin-free skin and immunity gummies made in India with no added sugar. Lab tested, from ₹549. Free shipping on prepaid orders.",
  path: "/",
});

// Statically generated and cached at the edge; refreshed every hour and
// immediately whenever content is changed through the admin API.
export const revalidate = 3600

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
      <Navbar />
      <main>
        <NewYearBanner />
        <HomeHero />
        <HomeProducts products={products} />
        <HomeBand />
        <HomePlaybook />
        <HomeGoals />
        <HomeSpotlights immunity={immunity} skin={skin} />
        <HomeFounder />
        <HomeProof />
        <HomeGram />
        <HomeFAQ />
      </main>
      <HomeNewsletter />
      <Footer />
      <ShopBar products={live} />
    </div>
  );
}
