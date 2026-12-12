import {
  LeafIcon,
  SproutIcon,
  ZapIcon,
  CitrusIcon,
  PlantIcon,
  SunIcon,
  PillIcon,
  DnaIcon,
  GrapeIcon,
  FlowerIcon,
  ShieldCheckIcon,
  SparklesIcon,
} from "@/components/Icons";
import type { ReactNode } from "react";

interface IngredientItem {
  name: string;
  amount: string;
  icon: ReactNode;
}

interface BenefitItem {
  name: string;
  icon: ReactNode;
}

const IC = "h-5 w-5 text-white";
const BC = "h-5 w-5 text-white";

// Doses are per serving (2 gummies) and must match the pack label.
const INGREDIENTS: IngredientItem[] = [
  { name: "Spirulina", amount: "300mg per serving", icon: <LeafIcon className={IC} /> },
  { name: "Giloy Extract", amount: "200mg per serving", icon: <SproutIcon className={IC} /> },
  { name: "Elemental Zinc", amount: "10mg per serving", icon: <ZapIcon className={IC} /> },
  { name: "Hyaluronic Acid", amount: "99mg per serving", icon: <DnaIcon className={IC} /> },
  { name: "Sea Buckthorn", amount: "100mg per serving", icon: <CitrusIcon className={IC} /> },
  { name: "Vitamin C", amount: "In Skin Support", icon: <SunIcon className={IC} /> },
  { name: "Rosehip Extract", amount: "In Skin Support", icon: <FlowerIcon className={IC} /> },
  { name: "Grapeseed Extract", amount: "In Skin Support", icon: <GrapeIcon className={IC} /> },
  { name: "Pectin Base", amount: "100% Vegan", icon: <PlantIcon className={IC} /> },
  { name: "Monk Fruit", amount: "No added sugar", icon: <LeafIcon className={IC} /> },
];

// Only claims the formulas can support (FSSAI: "supports", never "boosts",
// "cures" or organ-specific benefits like heart, bone, sleep or focus).
const BENEFITS: BenefitItem[] = [
  { name: "Immune Support", icon: <ShieldCheckIcon className={BC} /> },
  { name: "Skin Hydration Support", icon: <SparklesIcon className={BC} /> },
  { name: "100% Vegan", icon: <SproutIcon className={BC} /> },
  { name: "No Added Sugar", icon: <LeafIcon className={BC} /> },
  { name: "No Gelatin", icon: <PlantIcon className={BC} /> },
  { name: "Lab Tested Every Batch", icon: <ShieldCheckIcon className={BC} /> },
  { name: "Doses Printed on Pack", icon: <PillIcon className={BC} /> },
  { name: "Made in India", icon: <SunIcon className={BC} /> },
];

export default function IngredientsSection() {
  return (
    <section className="w-full overflow-hidden bg-white py-16 sm:py-20">
      {/* Section heading */}
      <div className="mx-auto mb-10 max-w-2xl px-4 text-center sm:mb-14">
        <h2 className="font-heading text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          What goes inside
        </h2>
        <p className="mt-3 text-base text-gray-500">
          Real ingredients at real doses. Nothing hidden, nothing faked.
        </p>
      </div>

      {/* Row 1 — Ingredients (scrolls left) */}
      <div className="relative mb-4 sm:mb-5">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-24" />

        <div className="flex animate-marquee">
          {[...INGREDIENTS, ...INGREDIENTS].map((item, i) => (
            <div
              key={`ing-${i}`}
              className="mx-2 flex shrink-0 items-center gap-3 rounded-full border border-gray-200 bg-black px-5 py-3 sm:mx-3 sm:px-6 sm:py-3.5"
            >
              <span className="flex shrink-0 items-center justify-center">
                {item.icon}
              </span>
              <div className="flex flex-col">
                <span className="text-sm font-semibold text-white whitespace-nowrap">
                  {item.name}
                </span>
                <span className="text-[11px] text-gray-400 whitespace-nowrap">
                  {item.amount}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Row 2 — Health Benefits (scrolls right) */}
      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-24" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-24" />

        <div className="flex animate-marquee-reverse">
          {[...BENEFITS, ...BENEFITS].map((item, i) => (
            <div
              key={`ben-${i}`}
              className="mx-2 flex shrink-0 items-center gap-3 rounded-full border border-gray-200 bg-black px-5 py-3 sm:mx-3 sm:px-6 sm:py-3.5"
            >
              <span className="flex shrink-0 items-center justify-center">
                {item.icon}
              </span>
              <span className="text-sm font-semibold text-white whitespace-nowrap">
                {item.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
