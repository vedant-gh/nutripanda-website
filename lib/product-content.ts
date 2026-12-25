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
  /** Summary of a third-party lab's results, per serving of 2 gummies. */
  labResults?: { test: string; label: string; result: string; method: string }[]
  /** Actives in the formula that the lab report does not cover yet. */
  formulaDoses?: { name: string; dose: string }[]
  /** "Sound familiar?" block shown right under the hero. */
  painPoints: { heading: string; intro: string; items: { pain: string; help: string }[] }
  /** Who should take it, as short personas. */
  personas: { title: string; body: string }[]
  howToTake: string[]
  notFor: string[]
  faqs: ProductFaq[]
}

/** Facts that apply to every NutriPanda product. */
export const QUALITY_FACTS = {
  fssaiLicence: '12226026000232',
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
      body: 'FSSAI licence no. 12226026000232. The licence number is printed on every pack.',
    },
  ],
} as const

const SHARED_HOW_TO_TAKE = [
  'Adults: chew 2 gummies once a day. That is one serving.',
  'Children above 12: 1 gummy a day, or as directed by a dietitian. Not for children under 12.',
  'Take them at any time, with or without food. Same time every day makes it a habit.',
  'Each pack has 30 gummies, which is 15 servings, so one pack lasts an adult 15 days.',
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

const BOTH_FAQ: ProductFaq = {
  question: 'Can I take Immunity Support and Skin Support together?',
  answer:
    'Both contain zinc: 10 mg per serving in Immunity Support and 13.4 mg in Skin Support, so a full serving of each adds up to 23.4 mg a day, more than twice the daily amount in Immunity Support alone. Ask your doctor or a dietitian before taking both every day, especially if you already take a multivitamin or a zinc supplement.',
}

const DELIVERY_FAQ: ProductFaq = {
  question: 'When will it arrive, and can I pay cash on delivery?',
  answer:
    'Orders are processed in 1 to 2 business days and usually delivered 4 to 7 business days after dispatch. Shipping is free on prepaid orders. Cash on delivery is available for a flat ₹20 fee.',
}

export const PRODUCT_CONTENT: Record<string, ProductContent> = {
  'immunity-support': {
    labResults: [
      { test: 'Spirulina', label: '600 mg', result: 'Confirmed: phycocyanin 863.5 mg/kg', method: 'Marker assay' },
      { test: 'Beta carotene (from spirulina)', label: 'Natural', result: '34.6 mg per 100 g', method: 'Assay' },
      { test: 'Added sugar', label: 'None added', result: 'Not detected', method: 'Assay' },
      { test: 'Elemental zinc', label: '10 mg', result: 'Confirmed', method: 'Lab test' },
    ],
    formulaDoses: [
      { name: 'Giloy extract', dose: '400 mg' },
    ],
    summary:
      'Immunity Support is a daily vegan gummy with spirulina, giloy and 10 mg of elemental zinc per serving, sweetened with monk fruit and set with pectin instead of gelatin.',
    why: {
      heading: 'Why we made Immunity Support',
      paragraphs: [
        'A lot of supplements in India list impressive ingredients at amounts too small to matter. The industry calls it "angel dusting": a pinch of the hero ingredient so it can go on the label. We started NutriPanda to do the opposite and put real, label-declared doses in a format people will actually keep taking.',
        'So every serving states exactly what you get: 600 mg of spirulina, 400 mg of giloy (Tinospora cordifolia, a herb used in Ayurveda for generations) and 10 mg of elemental zinc. Elemental means the zinc itself, not the weight of the whole compound, which is the number that actually counts. Zinc contributes to the normal function of the immune system.',
        'Those amounts are not a promise on the front of the pack. An independent NABL-accredited lab tests every batch against them, and the QR code on your pack opens the report for your batch.',
      ],
    },
    painPoints: {
      heading: 'Sound familiar?',
      intro: 'Immunity Support is for the days when your routine is doing a lot and your plate is not.',
      items: [
        {
          pain: '"Every time the season changes, I\'m the first one down."',
          help: 'Each serving gives you 10 mg of zinc, which contributes to the normal function of the immune system. Two gummies a day keeps it steady through the switch.',
        },
        {
          pain: '"Office, metro, flights. Whatever is going around, I\'m around it."',
          help: 'Crowded days are when a daily habit matters most. No water, no tablet, no fuss: chew two and go.',
        },
        {
          pain: '"Greens? Most days it\'s chai and whatever\'s quick."',
          help: 'Spirulina is a green algae people add when their meals skip the greens. You get 600 mg of it in every serving.',
        },
        {
          pain: '"I buy tablets, then forget them after a week."',
          help: 'They taste like a treat, so you actually look forward to them. Habits that taste good are the ones that stick.',
        },
      ],
    },
    personas: [
      { title: 'Office-goers and commuters', body: 'Packed metros, shared ACs and back-to-back meetings.' },
      { title: 'Students and hostel life', body: 'Mess food, late nights and exam season.' },
      { title: 'Frequent travellers', body: 'New cities, new food, broken routines.' },
      { title: 'Busy parents', body: 'Looking after everyone else first. This one is for you.' },
      { title: 'Season-change sufferers', body: 'Anyone who dreads the switch to monsoon or winter.' },
      { title: 'Tablet-haters', body: 'Anyone who wants a daily routine without swallowing pills.' },
    ],
    howToTake: SHARED_HOW_TO_TAKE,
    notFor: SHARED_NOT_FOR,
    faqs: [
      {
        question: 'How many Immunity Support gummies should I take a day?',
        answer:
          'Adults: 2 gummies a day. Children above 12: 1 gummy a day, or as directed by a dietitian. Two gummies is one adult serving and gives you 10 mg of elemental zinc. Do not exceed the recommended serving.',
      },
      {
        question: 'What is in each serving of Immunity Support?',
        answer:
          'Two gummies give you 600 mg of spirulina, 400 mg of giloy and 10 mg of elemental zinc, set with fruit pectin and sweetened with monk fruit. The pack lists spirulina (300 mg) and giloy (200 mg) per gummy. The full ingredient list is under What\'s inside above.',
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
      BOTH_FAQ,
      {
        question: 'What do they taste like?',
        answer: 'Kacha mango: a tangy, raw-mango bite, made with natural flavours. Most people say it tastes like a sweet, not a supplement.',
      },
      DELIVERY_FAQ,
      COA_FAQ,
      RETURNS_FAQ,
    ],
  },

  'skin-support': {
    labResults: [
      { test: 'Hyaluronic acid', label: '99 mg', result: '99 mg', method: 'Assay' },
      { test: 'Zinc', label: '13.4 mg', result: '13.4 mg', method: 'Assay' },
      { test: 'Grapeseed extract', label: '140 mg', result: 'Identity confirmed', method: 'TLC' },
      { test: 'Vitamin C', label: '89.6 mg', result: 'Presence confirmed', method: 'Lab test' },
    ],
    formulaDoses: [
      { name: 'Sea buckthorn extract', dose: '200 mg' },
      { name: 'Rosehip extract', dose: '200 mg' },
      { name: 'Bamboo silica', dose: '10 mg' },
    ],
    summary:
      'Skin Support is a daily vegan gummy with 99 mg of hyaluronic acid, 200 mg of sea buckthorn extract, vitamin C and zinc, plus 200 mg of rosehip extract, 140 mg of grapeseed extract and 10 mg of silica from bamboo extract, set with pectin instead of gelatin.',
    why: {
      heading: 'Why we made Skin Support',
      paragraphs: [
        'Hyaluronic acid is in a lot of beauty gummies, often at around 5 mg, which is little more than a label mention. Skin Support has 99 mg per serving.',
        'Each serving also has 200 mg of sea buckthorn extract. Sea buckthorn is an orange berry from the Himalaya and a natural source of omega-7 fatty acids.',
        'Vitamin C contributes to normal collagen formation for the normal function of the skin, and zinc contributes to the maintenance of normal skin. Both are in every serving, alongside rosehip extract, grapeseed extract and silica from bamboo extract.',
        'We started NutriPanda because too many supplements in India rely on "angel dusting": a token amount of the hero ingredient so it can appear on the front of the pack. Every Skin Support batch is tested by an independent NABL-accredited lab, and the report is one QR scan away.',
      ],
    },
    painPoints: {
      heading: 'Sound familiar?',
      intro: 'Skin Support is for skin that is doing its best against long days, dry air and too little water.',
      items: [
        {
          pain: '"My skin feels tight and dry by 4 pm, no matter what I put on it."',
          help: 'Creams work on the outside. Each serving has 99 mg of hyaluronic acid for hydration support from within.',
        },
        {
          pain: '"AC all day at work, heater all night in winter."',
          help: 'Dry air pulls moisture from your skin. A daily serving pairs with your water bottle and moisturiser, not instead of them.',
        },
        {
          pain: '"Late nights and screens. My face looks as tired as I feel."',
          help: 'Vitamin C contributes to normal collagen formation for the normal function of the skin, and zinc contributes to the maintenance of normal skin.',
        },
        {
          pain: '"I have a 7-step routine and still feel like something is missing."',
          help: 'Skin care is also what you put in. Two gummies a day add sea buckthorn, rosehip and grapeseed to the routine.',
        },
      ],
    },
    personas: [
      { title: 'AC-all-day workers', body: 'Eight hours of dry office air shows on your skin.' },
      { title: 'Screen-heavy, sleep-light', body: 'Late nights, long screen hours, tired-looking skin.' },
      { title: 'Winter-dry skin', body: 'Anyone whose skin feels tight when the weather turns.' },
      { title: 'Low water drinkers', body: 'You know you should drink more. This is a backup, not a replacement.' },
      { title: 'Skincare lovers', body: 'Already doing the outside. Add the inside.' },
      { title: 'Pill-avoiders', body: 'Want a skin supplement that does not feel like medicine.' },
    ],
    howToTake: [
      ...SHARED_HOW_TO_TAKE,
      'Give it time. Skin renews over weeks, so judge it after consistent daily use rather than after a few days.',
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
          'Each serving has 200 mg of sea buckthorn extract. Sea buckthorn is an orange berry from the Himalaya and a natural source of omega-7 fatty acids.',
      },
      {
        question: 'How many Skin Support gummies should I take a day?',
        answer:
          'Adults: 2 gummies a day. Children above 12: 1 gummy a day, or as directed by a dietitian. A pack of 30 gummies lasts an adult 15 days.',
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
      BOTH_FAQ,
      {
        question: 'What do they taste like?',
        answer: 'Mixed berry, made with natural flavours. Sweet and fruity, with no medicine taste.',
      },
      DELIVERY_FAQ,
      COA_FAQ,
      RETURNS_FAQ,
    ],
  },
}

export function getProductContent(slug: string): ProductContent | null {
  return PRODUCT_CONTENT[slug] ?? null
}
