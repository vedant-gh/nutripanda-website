"use client";

import Image from "next/image";
import Link from "next/link";
import AddToCartButton from "@/components/AddToCartButton";
import type { Product } from "@/types/supabase";
import { productExtras, formatRupees } from "@/components/home/product-extras";
import { useVelocityTilt } from "@/lib/motion/hooks";

const BTN =
  "inline-flex min-h-[52px] flex-1 items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-5 text-[14px] font-extrabold uppercase tracking-[0.1em] text-[#121212] transition-colors hover:bg-[#b5e43f] disabled:cursor-not-allowed disabled:opacity-50 sm:max-w-[240px]";

const BTN_COMPACT =
  "inline-flex min-h-[46px] w-full items-center justify-center rounded-full border-[1.5px] border-[#121212] bg-[#c8f25a] px-3 text-[12px] font-extrabold uppercase tracking-[0.06em] text-[#121212] transition-colors hover:bg-[#b5e43f] disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-[52px] sm:w-auto sm:max-w-[240px] sm:flex-1 sm:px-5 sm:text-[14px] sm:tracking-[0.1em]";

/** `compact` fits two cards side by side on phones; from 640px up both look the same. */
export function ProductTile({ p, priority = false, compact = false }: { p: Product; priority?: boolean; compact?: boolean }) {
  const x = productExtras(p);
  const img = p.images?.[0];
  const hasDiscount = p.compare_at_price && p.compare_at_price > p.price;
  return (
    <article key={p.id} className="flex flex-col overflow-hidden rounded-lg border-[1.5px] border-[#121212] bg-white">
                <Link href={`/products/${p.slug}`} className="relative block aspect-[5/4] overflow-hidden" style={{ background: x.tint }}>
                  {x.badge && (
                    <span className={`${compact && !p.is_coming_soon ? "hidden sm:block" : ""} absolute left-3 top-3 z-10 rounded-full sm:left-4 sm:top-4 bg-[#121212] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#fff8e7] sm:text-[12px]`}>
                      {p.is_coming_soon ? "Coming soon" : x.badge}
                    </span>
                  )}
                  {img && (
                    <Image
                      src={img}
                      alt={p.name}
                      fill
                      sizes={compact ? "(max-width: 640px) 50vw, 620px" : "(max-width: 640px) 100vw, 620px"}
                      priority={priority}
                      className={`object-contain mix-blend-multiply transition-transform duration-500 hover:scale-[1.04] ${compact ? "p-2 sm:p-6" : "p-6"}`}
                    />
                  )}
                </Link>
                <div className={`flex flex-1 flex-col ${compact ? "gap-2 p-3 sm:gap-3 sm:p-6" : "gap-3 p-5 sm:p-6"}`}>
                  <h3 className={`font-extrabold uppercase leading-tight sm:text-[24px] ${compact ? "text-[16px]" : "text-[22px]"}`} style={{ fontFamily: "'Archivo Variable', sans-serif", fontStretch: "85%" }}>
                    <Link href={`/products/${p.slug}`}>{p.name}</Link>
                  </h3>
                  {(x.line || p.short_description) && (
                    <p className={`text-[15px] leading-relaxed text-[#3d3d3d] ${compact ? "hidden sm:block" : ""}`}>{x.line ?? p.short_description}</p>
                  )}
                  {compact && x.doses.length > 0 && (
                    <p className="text-[12px] font-semibold leading-snug text-[#3d3d3d] sm:hidden">
                      {x.doses.map((d) => `${d.label} ${d.amount}`.trim()).join(" · ")}
                    </p>
                  )}
                  {x.doses.length > 0 && (
                    <div className={`flex-wrap gap-2 ${compact ? "hidden sm:flex" : "flex"}`}>
                      {x.doses.map((d) => (
                        <span key={d.label} className="rounded-full border border-[#121212] bg-[#fff8e7] px-2.5 py-1 text-[12px] font-bold">
                          {d.label} {d.amount}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className={`mt-auto flex flex-wrap items-center justify-between ${compact ? "gap-2 pt-1 sm:gap-3 sm:pt-2" : "gap-3 pt-2"}`}>
                    <div className="flex items-baseline gap-2">
                      {p.is_coming_soon ? (
                        <span className="text-[18px] font-bold text-[#555]">Coming soon</span>
                      ) : (
                        <>
                          <span className={`np-num sm:text-[28px] ${compact ? "text-[22px]" : "text-[28px]"}`}>{formatRupees(p.price)}</span>
                          {hasDiscount && <span className="text-[15px] text-[#666] line-through">{formatRupees(p.compare_at_price!)}</span>}
                        </>
                      )}
                    </div>
                    {!p.is_coming_soon && (
                      <AddToCartButton product={p} className={compact ? BTN_COMPACT : BTN} ariaLabel={`Add ${p.name} to cart`} />
                    )}
                  </div>
                </div>
              </article>
  );
}

/** The live gummies as buy cards, for pages where people read before they shop. */
export function BuyCards({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 text-left sm:gap-6">
      {products.map((p) => (
        <ProductTile key={p.id} p={p} compact />
      ))}
    </div>
  );
}

export default function HomeProducts({ products }: { products: Product[] }) {
  // Velocity tilt: the cards lean a little with scroll speed and settle back.
  const tiltRef = useVelocityTilt<HTMLDivElement>();
  if (products.length === 0) return null;

  return (
    <section id="shop" data-buy className="scroll-mt-20 px-4 pb-10 pt-6 sm:px-6 sm:pb-14 sm:pt-16">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-4 sm:gap-10">
        <div className="flex items-end justify-between gap-3 sm:gap-4">
          <h2 className="np-display text-[30px] sm:text-[64px] lg:text-[76px]">
            The panda <em>favourites</em>
          </h2>
          <Link href="/products" className="inline-flex min-h-[44px] shrink-0 items-center text-[12px] sm:text-[14px] font-extrabold uppercase tracking-[0.08em] underline underline-offset-4">
            Explore all →
          </Link>
        </div>

        <div ref={tiltRef} className="grid grid-cols-2 gap-3 sm:gap-6 lg:gap-7">
          {products.map((p) => (
            <div key={p.id} className="np-tilt">
              <ProductTile p={p} compact />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SpotlightBuy({ product }: { product: Product }) {
  const hasDiscount = product.compare_at_price && product.compare_at_price > product.price;
  return (
    <div className="flex flex-wrap items-center gap-4 pt-2">
      <span className="np-num text-[30px]">{formatRupees(product.price)}</span>
      {hasDiscount && <span className="text-[16px] text-[#666] line-through">{formatRupees(product.compare_at_price!)}</span>}
      <AddToCartButton
        product={product}
        ariaLabel={`Add ${product.name} to cart`}
        className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#121212] px-8 text-[14px] font-extrabold uppercase tracking-[0.1em] text-[#c8f25a] transition-opacity hover:opacity-90 disabled:opacity-50"
      />
      <Link href={`/products/${product.slug}`} className="text-[14px] font-bold underline underline-offset-4">
        Full details
      </Link>
    </div>
  );
}
