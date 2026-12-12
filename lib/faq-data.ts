// Home-page FAQ content. Shared by the FAQ UI (FAQSection) and the FAQPage
// JSON-LD on the home page, so the rendered answers and the structured data
// never drift apart.
//
// Keep every answer true to the pack label, the returns page and the shipping
// page. These are foods (FSSAI nutraceuticals), not medicines.

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: "What is in your gummies?",
    answer:
      "Immunity Support has 300 mg of spirulina, 200 mg of giloy and 10 mg of elemental zinc per serving. Skin Support has 99 mg of hyaluronic acid and 100 mg of sea buckthorn extract per serving, plus vitamin C, zinc, rosehip extract, grapeseed extract and silica from bamboo extract. One serving is two gummies. Both are set with fruit pectin and sweetened with monk fruit, and each product page lists the full ingredients.",
  },
  {
    question: "How do I know the doses on the label are real?",
    answer:
      "Every batch is tested by an independent NABL-accredited lab. Scan the QR code on your pack and it opens the Certificate of Analysis for that exact batch, so you can compare the lab's numbers with the label yourself.",
  },
  {
    question: "Are your products vegan?",
    answer:
      "Yes. All NutriPanda gummies are 100% vegan. We use pectin, a fibre from fruit, instead of gelatin, so there are no animal-derived ingredients.",
  },
  {
    question: "Do the gummies contain sugar?",
    answer:
      "There is no added sugar. The gummies are sweetened with monk fruit.",
  },
  {
    question: "How many gummies should I take per day?",
    answer:
      "Two gummies a day for adults. That is one serving. Take them at any time, with or without food, and do not exceed the recommended serving. Check with your doctor first if you are pregnant, nursing or on medication.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Orders are packed within 1 to 2 business days and usually arrive 4 to 7 business days after dispatch. Delivery is free on prepaid orders, and you get a tracking link by email or WhatsApp once your order ships.",
  },
  {
    question: "What if my pack arrives damaged or wrong?",
    answer:
      "We replace or refund packs that arrive damaged, are the wrong product, have a manufacturing defect or are past expiry. Record an unboxing video and contact us within 48 hours of delivery. Because these are consumables, we cannot take back opened packs or change-of-mind returns. Full details are on our returns page.",
  },
  {
    question: "How should I store the gummies?",
    answer:
      "Keep the pack closed in a cool, dry place away from direct sunlight. There is no need to refrigerate, but heat and humidity can make gummies soft or sticky.",
  },
];
