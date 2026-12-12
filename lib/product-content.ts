/**
 * Long-form, code-side copy for product detail pages, keyed by product slug.
 *
 * Supabase still owns name, price, ingredients and badges. This file adds the
 * editorial sections (why it exists, how to take it, who it's for, quality,
 * FAQs) so each product page answers real buyer questions.
 *
 * Every claim here must stay true to the pack label and the company profile.
 * Keep wording to "supports" / "contributes to" — these are foods (FSSAI
 * nutraceuticals), not medicines, so never say treat, cure, prevent or fight.
 */

export interface ProductFaq {
  question: string
  answer: string
}

export interface ProductContent {
  /** One-line answer to "what is this?" shown above the long copy. */
  summary: string
  /** "Why we made it" paragraphs. */
  why: { heading: string; paragraphs: string[] }
  howToTake: string[]
  whoItsFor: string[]
  notFor: string[]
  faqs: ProductFaq[]
}

/** Facts that apply to every NutriPanda product. */
export const QUALITY_FACTS = {
  fssaiLicence: '17722026000232',
  points: [
    {
      title: 'Made in a GMP-certified facility',
      body: 'Every pack is manufactured in a Good Manufacturing Practice certified facility in India.',
    },
    {
      title: 'Every batch tested by a NABL-accredited lab',
      body: 'An independent, NABL-accredited laboratory tests each batch. We do not self-certify.',
    },
    {
      title: 'Scan the QR code, read the report',
      body: 'The QR code on every pack opens the Certificate of Analysis (CoA) for that exact batch.',
    },
    {
      title: 'FSSAI licensed',
      body: 'FSSAI licence no. 17722026000232. The licence number is printed on every pack.',
    },
  ],
} as const

const SHARED_HOW_TO_TAKE = [
  'Chew 2 gummies once a day. That is one serving.',
  'Take them at any time, with or without food. Same time every day makes it a habit.',
  'Each pack has 30 gummies, which is 15 servings, so one pack lasts 15 days.',
  'Do not take more than the recommended serving.',
]

const SHARED_NOT_FOR = [
  'Anyone who is pregnant, nursing or taking prescription medication, unless their doctor has said yes first.',
  'Anyone looking for a medicine. This is a nutritional supplement, not a treatment for any disease.',
]

const RETURNS_FAQ: ProductFaq = {
  question: 'What if my pack arrives damaged?',
  answer:
    'We replace or refund packs that arrive damaged, are the wrong product, have a manufacturing defect or are past expiry. Record an unboxing video and contact us within 48 hours of delivery. Because these are consumables, we cannot accept returns for change of mind or opened packs. Full details are on our returns page.',
}

const COA_FAQ: ProductFaq = {
  question: 'How do I check the lab report for my pack?',
  answer:
    'Scan the QR code printed on the pack. It opens the Certificate of Analysis for that batch, issued by an independent NABL-accredited lab.',
}

export const PRODUCT_CONTENT: Record<string, ProductContent> = {
  'immunity-support': {
    summary:
      'Immunity Support is a daily vegan gummy with spirulina, giloy and 10 mg of elemental zinc per serving, sweetened with monk fruit and set with pectin instead of gelatin.',
    why: {
      heading: 'Why we made Immunity Support',
      paragraphs: [
        'A lot of supplements in India list impressive ingredients at amounts too small to matter. The industry calls it "angel dusting": a pinch of the hero ingredient so it can go on the label. We started NutriPanda to do the opposite and put real, label-declared doses in a format people will actually keep taking.',
        'So every serving states exactly what you get: 300 mg of spirulina, 200 mg of giloy (Tinospora cordifolia, a herb used in Ayurveda for generations) and 10 mg of elemental zinc. Elemental means the zinc itself, not the weight of the whole compound, which is the number that actually counts. Zinc contributes to the normal function of the immune system.',
        'Those amounts are not a promise on the front of the pack. An independent NABL-accredited lab tests every batch against them, and the QR code on your pack opens the report for your batch.',
      ],
    },
    howToTake: SHARED_HOW_TO_TAKE,
    whoItsFor: [
      'Adults who want a simple daily zinc and spirulina routine without swallowing tablets.',
      'People who read labels and want to know the actual dose, not just the ingredient name.',
      'Vegans and vegetarians: the gummies are 100% plant-based, set with fruit pectin.',
      'Anyone avoiding added sugar: monk fruit does the sweetening.',
    ],
    notFor: SHARED_NOT_FOR,
    faqs: [
      {
        question: 'How many Immunity Support gummies should I take a day?',
        answer:
          'Two gummies a day for adults. Two gummies is one serving and gives you 10 mg of elemental zinc. Do not exceed the recommended serving.',
      },
      {
        question: 'What is in each serving of Immunity Support?',
        answer:
          'Two gummies give you 300 mg of spirulina, 200 mg of giloy and 10 mg of elemental zinc, set with fruit pectin and sweetened with monk fruit. The full ingredient list is in Key Ingredients above.',
      },
      {
        question: 'Does Immunity Support contain sugar?',
        answer:
          'There is no added sugar. The gummies are sweetened with monk fruit.',
      },
      {
        question: 'Are the gummies vegan?',
        answer:
          'Yes. They are set with pectin, a fibre from fruit, instead of gelatin, which comes from animals. There are no animal-derived ingredients.',
      },
      {
        question: 'Can Immunity Support cure or prevent illness?',
        answer:
          'No. It is a nutritional supplement, not a medicine. Zinc contributes to the normal function of the immune system as part of a balanced diet, sleep and activity. If you are unwell, see a doctor.',
      },
      COA_FAQ,
      RETURNS_FAQ,
    ],
  },

  'skin-support': {
    summary:
      'Skin Support is a daily vegan gummy with 99 mg of hyaluronic acid, 100 mg of sea buckthorn extract, vitamin C and zinc, plus rosehip extract, grapeseed extract and silica from bamboo extract, set with pectin instead of gelatin.',
    why: {
      heading: 'Why we made Skin Support',
      paragraphs: [
        'Hyaluronic acid is in a lot of beauty gummies, often at around 5 mg, which is little more than a label mention. Skin Support has 99 mg per serving.',
        'Each serving also has 100 mg of sea buckthorn extract. Sea buckthorn is an orange berry from the Himalaya and a natural source of omega-7 fatty acids.',
        'Vitamin C contributes to normal collagen formation for the normal function of the skin, and zinc contributes to the maintenance of normal skin. Both are in every serving, alongside rosehip extract, grapeseed extract and silica from bamboo extract.',
        'We started NutriPanda because too many supplements in India rely on "angel dusting": a token amount of the hero ingredient so it can appear on the front of the pack. Every Skin Support batch is tested by an independent NABL-accredited lab, and the report is one QR scan away.',
      ],
    },
    howToTake: [
      ...SHARED_HOW_TO_TAKE,
      'Give it time. Skin renews over weeks, so judge it after consistent daily use rather than after a few days.',
    ],
    whoItsFor: [
      'Adults who want a hyaluronic acid supplement with a meaningful, declared dose.',
      'People who prefer a chewable over capsules or powders.',
      'Vegans and vegetarians: set with fruit pectin, no gelatin, no animal-derived ingredients.',
      'Anyone who wants to check the lab report for their own batch before trusting the label.',
    ],
    notFor: SHARED_NOT_FOR,
    faqs: [
      {
        question: 'How much hyaluronic acid is in Skin Support?',
        answer:
          '99 mg of hyaluronic acid per serving of two gummies. Many beauty gummies use around 5 mg.',
      },
      {
        question: 'How much sea buckthorn is in Skin Support?',
        answer:
          'Each serving has 100 mg of sea buckthorn extract. Sea buckthorn is an orange berry from the Himalaya and a natural source of omega-7 fatty acids.',
      },
      {
        question: 'How many Skin Support gummies should I take a day?',
        answer:
          'Two gummies a day for adults. That is one serving. A pack of 30 gummies lasts 15 days.',
      },
      {
        question: 'Is Skin Support vegan?',
        answer:
          'Yes. The gummies are set with pectin from fruit instead of gelatin and contain no animal-derived ingredients.',
      },
      {
        question: 'How long before I notice a difference?',
        answer:
          'Supplements are not instant. Skin renews over a period of weeks, so take Skin Support every day alongside water, sleep and sunscreen, and judge it after several weeks of consistent use.',
      },
      COA_FAQ,
      RETURNS_FAQ,
    ],
  },
}

export function getProductContent(slug: string): ProductContent | null {
  return PRODUCT_CONTENT[slug] ?? null
}
