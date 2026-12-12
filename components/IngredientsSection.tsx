import Link from "next/link";

// What is actually in each product, per serving (2 gummies). Doses must match
// the pack label and lib/product-content.ts. Ingredients without a declared
// dose on the site are listed by name only.

interface Ingredient {
  name: string;
  dose?: string;
}

interface Formula {
  slug: string;
  name: string;
  accent: string;
  tint: string;
  ingredients: Ingredient[];
}

const FORMULAS: Formula[] = [
  {
    slug: "immunity-support",
    name: "Immunity Support",
    accent: "#FF7731",
    tint: "bg-[#FFF3EC]",
    ingredients: [
      { name: "Spirulina", dose: "300 mg" },
      { name: "Giloy extract", dose: "200 mg" },
      { name: "Elemental zinc", dose: "10 mg" },
      { name: "Monk fruit (sweetener)" },
      { name: "Fruit pectin (no gelatin)" },
    ],
  },
  {
    slug: "skin-support",
    name: "Skin Support",
    accent: "#12BC00",
    tint: "bg-[#EEFBE9]",
    ingredients: [
      { name: "Hyaluronic acid", dose: "99 mg" },
      { name: "Sea buckthorn extract", dose: "100 mg" },
      { name: "Vitamin C" },
      { name: "Zinc" },
      { name: "Rosehip extract" },
      { name: "Grapeseed extract" },
      { name: "Silica from bamboo extract" },
    ],
  },
];

export default function IngredientsSection() {
  return (
    <section id="ingredients" className="w-full bg-white px-4 py-16 sm:px-6 sm:py-24">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-14">
          <h2 className="font-heading text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            What&apos;s actually inside
          </h2>
          <p className="mt-3 text-base text-gray-500 sm:text-lg">
            The full formula, with the dose per serving of two gummies. The same
            numbers are printed on the pack and checked by the lab.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2">
          {FORMULAS.map((formula) => (
            <div
              key={formula.slug}
              className={`flex flex-col rounded-3xl ${formula.tint} p-6 sm:p-8`}
            >
              <div className="flex items-center justify-between gap-4">
                <h3 className="font-heading text-2xl font-bold text-gray-900">
                  {formula.name}
                </h3>
                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: formula.accent }}
                  aria-hidden
                />
              </div>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-gray-500">
                Per serving · 2 gummies
              </p>

              <ul className="mt-6 divide-y divide-black/10 border-y border-black/10">
                {formula.ingredients.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-baseline justify-between gap-4 py-3"
                  >
                    <span className="text-sm font-medium text-gray-800 sm:text-base">
                      {item.name}
                    </span>
                    {item.dose && (
                      <span className="shrink-0 text-sm font-bold text-gray-900 sm:text-base">
                        {item.dose}
                      </span>
                    )}
                  </li>
                ))}
              </ul>

              <Link
                href={`/products/${formula.slug}`}
                className="mt-6 inline-flex min-h-[44px] w-max items-center text-sm font-semibold text-gray-900 underline-offset-4 hover:underline"
              >
                See full label &rarr;
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
