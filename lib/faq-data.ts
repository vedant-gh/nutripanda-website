// Home-page FAQ content. Shared by the FAQ UI (FAQSection) and the FAQPage
// JSON-LD on the home page, so the rendered answers and the structured data
// never drift apart.

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: "What ingredients are in your gummies?",
    answer:
      "Immunity Support has spirulina (600 mg), giloy extract (400 mg) and elemental zinc (10 mg) per serving. Skin Support has hyaluronic acid (99 mg), sea buckthorn extract (200 mg), rosehip extract (200 mg), grapeseed extract (140 mg), bamboo silica (10 mg), vitamin C and zinc per serving. Both use a fruit-pectin base and monk fruit, with no added sugar. Each product page lists every dose in full.",
  },
  {
    question: "Are your products vegan?",
    answer:
      "Yes! All NutriPanda gummies are 100% vegan. We use pectin instead of gelatin so our supplements are suitable for vegetarians and vegans alike. They are also gluten-free and made without any major allergens.",
  },
  {
    question: "How should I store the supplements?",
    answer:
      "Store your gummies in a cool, dry place away from direct sunlight. Keep the pack tightly closed after each use. There is no need to refrigerate, but avoid storing them in hot or humid environments as this can cause the gummies to stick together or soften.",
  },
  {
    question: "Do you offer international shipping?",
    answer:
      "We currently ship across India with free delivery on all prepaid orders. International shipping is not available at the moment, but we are actively working on expanding to select countries. Sign up for our newsletter to be the first to know when we launch internationally.",
  },
  {
    question: "What is your return policy?",
    answer:
      "If your pack arrives damaged, is the wrong product, has a manufacturing defect or is past expiry, we replace or refund it. Record an unboxing video and contact us within 48 hours of delivery. Because gummies are consumables, we can't accept returns for change of mind or opened packs. Full details are on our returns page.",
  },
  {
    question: "How many gummies should I take per day?",
    answer:
      "Adults: 2 gummies a day. Children above 12: 1 gummy a day, or as directed by a dietitian. Take them at any time, with or without food. For best results, make them part of your daily routine. Do not exceed the recommended dosage. Consult your physician if you are pregnant, nursing, or on medication.",
  },
];
