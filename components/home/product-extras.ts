import type { Product } from "@/types/supabase";

export interface ProductExtras {
  kind: "immunity" | "skin" | "other";
  badge: string | null;
  line: string | null;
  tint: string;
  doses: { label: string; amount: string }[];
  /** What the gummy tastes like. */
  taste: string | null;
  /** Short "made for" tags shown on the product page. */
  forTags: string[];
}

/** Homepage-only copy for each live gummy. Doses match the printed pack. */
export function productExtras(p: Product): ProductExtras {
  const key = `${p.slug} ${p.name}`.toLowerCase();
  if (key.includes("immun")) {
    return {
      kind: "immunity",
      badge: "Daily immunity",
      line: "Spirulina, giloy and zinc to support your immune system, every day.",
      tint: "#fce3d3",
      taste: "Kacha mango: tangy raw-mango bite, with natural flavours",
      forTags: ["Weather swings", "Busy schedules", "Low on greens", "Adults & 12+"],
      doses: [
        { label: "Spirulina", amount: "600mg" },
        { label: "Giloy", amount: "400mg" },
        { label: "Zinc", amount: "10mg" },
      ],
    };
  }
  if (key.includes("skin")) {
    return {
      kind: "skin",
      badge: "99mg hyaluronic acid",
      line: "Hyaluronic acid, sea buckthorn and vitamin C for skin hydration support.",
      tint: "#ddf5d2",
      taste: "Mixed berry, with natural flavours",
      forTags: ["Dry, dull skin", "Long screen days", "Sun & pollution", "Low on fruits"],
      doses: [
        { label: "HA", amount: "99mg" },
        { label: "Sea buckthorn", amount: "200mg" },
        { label: "Vitamin C", amount: "" },
      ],
    };
  }
  return { kind: "other", badge: null, line: null, tint: "#f3efe2", doses: [], taste: null, forTags: [] };
}

export function formatRupees(paise: number) {
  return `₹${(paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}
