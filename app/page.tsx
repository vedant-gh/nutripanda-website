import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ProductCards from "@/components/ProductCards";
import BrandSection from "@/components/BrandSection";
import IngredientsSection from "@/components/IngredientsSection";
import PromiseRibbon from "@/components/PromiseRibbon";
import ProofSection from "@/components/ProofSection";
import FAQSection from "@/components/FAQSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import {
  getFeaturedProducts,
  getComingSoonProducts,
} from "@/lib/supabase/queries";
import { FAQS } from "@/lib/faq-data";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "NutriPanda | Clean Nutrition Gummies Made in India",
  description:
    "Vegan nutrition gummies made in India with declared doses, no added sugar and no gelatin. Every batch is tested by an independent NABL-accredited lab.",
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

  return (
    <div className="min-h-screen bg-white font-sans">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Navbar />
      <HeroSection />
      <ProductCards products={products} />
      <PromiseRibbon />
      <ProofSection />
      <IngredientsSection />
      <BrandSection />
      {/* Customer reviews go here once there are real, verifiable ones:
          render <TestimonialsSection testimonials={await getAllTestimonials()} />. */}
      <FAQSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
